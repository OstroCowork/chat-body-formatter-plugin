# Changelog

## 1.0.0
- Initial baseline release of `chat-body-formatter-plugin` (`Normal Chat Body Formatter`).
- Registers the `chat.body.render` pipeline handler (priority `60`) with `ResponseBodyAnalyzer` in `extension.js`.
- Provides `ChatBodyFormatter` (`chat.body` slot) with `parseMarkdownBlocks` GFM table/heading/blockquote/list parsing, PrismJS syntax-highlighted code blocks, clickable workspace file links (`readonly-editor.openFile`), and shimmer working indicator.
