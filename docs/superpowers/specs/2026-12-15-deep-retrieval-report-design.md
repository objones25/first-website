# Deep Retrieval report page: design

Status: built on 2026-12-15.

## Intent

Deep Retrieval was a research project: the work was running experiments and analyzing results. Its page was a long AI-written account. The owner asked for the team's final report, the repository and the demo instead, with generated text kept to a minimum.

## Approaches

1. The browser's own PDF viewer, with a page 1 picture on phones. Little code, no dependency; the viewer's look differs between browsers. **Picked by the owner.**
2. Every page as an image. Same on every device, but heavy, and the text cannot be selected or searched.
3. pdf.js. Most control, but a large dependency for one page.

## The PDF block

- New optional `Project` field: `paper: { src, title, pages, cover }`.
- New section `paper`, labelled "Paper", after Limits and before Evidence.
- From `md` up: an `<iframe>` of the PDF, opened at page width. Below `md`: the page 1 picture and the page count, linking to the PDF. Only one is rendered, because a hidden frame still downloads the PDF.
- The page 1 picture (`cover`) is made from the PDF with `pdftoppm`.

## Page content

Title, the report's title as the tagline, course and team, the report, and Demo, Report and GitHub buttons. The old sections, charts, slides and `docs/sources/deep-retrieval/REPORT.md` are removed. The PDF is `report/final_report.pdf` at drbm25 commit `56b8edd`.
