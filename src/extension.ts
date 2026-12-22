import {
	type TextDocument,
	type ExtensionContext,
	type HoverProvider,
	type Position,
	MarkdownString,
	Hover,
	languages,
} from "vscode"

export function activate(context: ExtensionContext) {
	const provider: HoverProvider = {
		provideHover(
			document: TextDocument,
			position: Position,
		): Hover | undefined {
			const range = document.getWordRangeAtPosition(position, /-?\d+/)

			if (!range) {
				return
			}

			const text = document.getText(range)
			const value = Number.parseInt(text)

			if (Number.isNaN(value) || !Number.isSafeInteger(value)) {
				return
			}

			const digits = Math.abs(value).toString().length

			let milliseconds: number

			if (digits === 10) {
				milliseconds = value * 1000
			} else if (digits === 13) {
				milliseconds = value
			} else {
				return
			}

			const date = new Date(milliseconds)

			if (Number.isNaN(date.getTime())) {
				return
			}

			const markdown = new MarkdownString()

			markdown.appendMarkdown("**Unix Timestamp**\n\n")
			markdown.appendCodeblock(date.toISOString(), "text")

			markdown.appendMarkdown(
				`\n- Seconds: \`${Math.floor(milliseconds / 1000)}\`\n` +
					`- Milliseconds: \`${milliseconds}\`\n` +
					`- Local: \`${date.toLocaleString()}\``,
			)

			return new Hover(markdown, range)
		},
	}

	context.subscriptions.push(
		languages.registerHoverProvider({ scheme: "file" }, provider),
	)
}

export function deactivate(): void {}
