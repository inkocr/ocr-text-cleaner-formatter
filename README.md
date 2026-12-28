# OCR Text Cleaner & Note Formatter (Firefox Add-on)

A lightweight, **zero-permission, 100% offline** Firefox Manifest V3 browser extension for cleaning noisy OCR output from handwritten notebooks, scanned PDFs, and screenshots.

Built as an open-source companion utility by **[InkOCR](https://inkocr.com/)** — AI Handwriting to Text, Word & Excel Online OCR.

---

## Features

- **Quick Clean All**: One-click pipeline that strips standalone page markers, rejoins hyphenated word splits (`recog-\nnition` → `recognition`), unwraps broken OCR line breaks, and collapses excess whitespace.
- **Fix Broken Lines**: Intelligently merges mid-sentence wraps while preserving headings, bullet lists, and pipe/tab-delimited tables.
- **Clean Extra Spaces**: Collapses repeated spaces and tabs, normalizes smart quotes, and trims excessive blank lines.
- **Markdown Bullets**: Normalizes messy bullets (`•`, `*`, `-`) and section headers into clean Markdown study notes.
- **Format as CSV**: Converts pipe-delimited, tab-separated, multi-space tabular, or key-value OCR lines into RFC-4180 CSV ready for Excel or Google Sheets.
- **Strip Page #s**: Removes standalone page headers/footers like `Page 1`, `p. 4`, or `- 3 -`.
- **Undo, Live Counters & Export**: Multi-step local undo, real-time word/line/character stats, one-click clipboard copy, and direct `.txt`, `.md`, and `.csv` download.
- **Pre-Loaded Sample**: Opens with a realistic noisy handwritten lecture note snippet so you can test every action immediately.

---

## Privacy & Permissions

- **Permissions**: `[]` (Zero browser permissions required)
- **Data Collection**: `none` (`data_collection_permissions.required = ["none"]`)
- **Network Requests**: Zero external API calls — 100% local vanilla HTML/CSS/JavaScript with no build step, no minification, and no `innerHTML`.

---

## Companion Online Tools

Need to extract text directly from handwritten photos, iPhone HEIC images, cursive pages, or scanned PDFs first?

- [InkOCR — Handwriting to Text](https://inkocr.com/)
- [Handwriting to Word (.docx)](https://inkocr.com/handwriting-to-word)
- [Handwriting to Excel (.xlsx)](https://inkocr.com/handwriting-to-excel)
- [Handwritten PDF to Text](https://inkocr.com/handwritten-pdf-to-text)
- [Cursive to Text Reader](https://inkocr.com/cursive-to-text)
- [Workflow Guide: How to Convert Handwritten Notes to Text, Word & Excel](https://indie-web-tools.blogspot.com/2026/12/how-to-convert-handwritten-notes-to.html)

---

## License

MIT License — see [LICENSE](LICENSE).
