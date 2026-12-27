# User guide

## Prepare a workbook

Use a trusted, unprotected .xlsx file with English in one column and one column per target language. The first row containing EN and at least one other uppercase language code becomes the header. Keep each code unique. Put each English string and its translations on the same row. Format target cells in the template, including right alignment and right-to-left reading order for Arabic and Persian. The app preserves existing cell styles when replacing text.

Limit each input to 16 MB compressed, under 64 MB expanded, fewer than 3,000 ZIP members, 12,000 worksheet rows and 30,000 target cells. Use much smaller samples for browser storage. Formula cells, non-text values and the interiors of merged ranges are skipped. Test on copies. Never use signed, macro-enabled or confidential workbooks.

## Choose a source

For a one-off job, choose a reference workbook in Workspace. For reuse, go to Memory, import a sheet or enter a single confirmed term. Search supports substring matching, including target text. Automatic filling requires a normalised English match in the same language. References from the selected workbook appear first. Different candidates require review, even if one was manually entered. Disabling a memory entry only affects future tasks. Remove an attached reference workbook separately.

## Inspect and revise

The report tracks the original fill count and remaining review items separately. The formatting count overlaps the fill count. The demo deliberately includes these cases:

| Cell | Finding | Suggested action |
| --- | --- | --- |
| F4 | An English phrase remains in Portuguese | Inspect the Portuguese candidate. |
| C6 | French wording differs from the reference | Decide whether to keep the existing text. |
| B7 | A German translation states four speeds instead of three | Check the source and use the matching reference. |
| H11 and I11 | An inch symbol remains untranslated | Check both right-to-left unit names. |
| B14 | One English instruction maps to two steps | Compare both steps before taking the first. |
| I15 | A numbered item lacks a space | Inspect Formatting. The number stays intact. |
| B16 to I16 | The reference has no matching entry | Request translations or edit each cell. |

Batch selection spans all pages in the current filter and skips existing decisions. Undo restores up to 20 selection states. The risk check runs on the proposed text. Acknowledge any remaining structural or parameter differences only after checking them. The app does not verify meaning. Earlier versions remain unchanged when you create a new version. Saving reviewed entries to memory skips unresolved items, plain unchanged matches and approved risk overrides.

## Export

Download the workbook after generating a revision. Only edited text cells are rewritten. Text is stored as strings, including text beginning with an equals sign. Inline rich formatting inside edited text may be lost. When enabled, the illustration option copies a floating picture anchored in the English column to unoccupied cells on the same row by reusing the embedded media. It does not resize or mirror drawings. Use equal-width columns and avoid overlapping objects, complex charts, signatures or in-cell image formulas. Verify the result in your spreadsheet application.

## Data handling

The application contains its demo workbooks and runs without network requests. By default data lives in tab memory. Encrypted persistence uses Web Crypto AES-GCM with a random IV and a key derived from the password using PBKDF2-HMAC-SHA-256 and a random salt. This covers saved history, including source workbooks, and memory entries. It does not cover exported files, the active screen or unsaved proposals. File-origin storage is browser-specific and limited. If saving fails, export the workbook before closing. Keep the original files separately. There is no password recovery. Use one tab at a time. The app is not a redaction tool.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The app does not start | Download the actual HTML, then open it in a current Chrome or Edge window. Embedded viewers may disable scripts. |
| No worksheet is recognised | Check the EN header, duplicate codes, cell types and worksheet selection. |
| A match appears in Search but is not filled | Check for substring-only results, existing target text, competing candidates or mismatched numbers. |
| Export is disabled | Generate a version or clear pending decisions. Audit mode is read-only. |
| An image is missing | Check the source anchor, target row occupancy and illustration option. |
