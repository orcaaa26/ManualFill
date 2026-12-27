# ManualFill

**[Live demo](https://orcaaa26.github.io/ManualFill/)** · [Download the demo](https://github.com/orcaaa26/ManualFill/archive/refs/heads/main.zip) · [简体中文](README.zh-CN.md) · [User guide](docs/guide.md) · [Design decisions](docs/case-study.md) · [Tests](docs/testing.md)


**Offline Excel localisation and review for technical writers.** Reuse approved wording, inspect exceptions and export a new workbook. The sample takes a fictional TF-08 tower fan from an English worksheet to eight target languages.

## What should a technical writer check first?

| In the sample | What the writer sees | Decision |
| --- | --- | --- |
| German · B14 | A matching reference adds a second instruction | Compare both steps and keep only the supported instruction. |
| Arabic · I15 | A missing space makes the second step easy to miss | Fix spacing without flagging a missing instruction. |
| Persian and Arabic · H11 / I11 | The source contains only a fraction and an inch mark | Review localised units while preserving the fraction. |

## Try the complete workflow

Download the repository as a ZIP, extract it, then open **ManualFill.html** in a current desktop version of Chrome or Edge. Choose **English** at the top right. No installation, network connection, Python runtime or API key is needed to use the app. A repository file preview displays source code; open the downloaded file instead.

1. In **Workspace**, keep the preloaded sample and select **Start fill**.
2. Find **B14**. The German reference includes an extra instruction. Choose **First step only**.
3. Select **Apply first references**. The manual decision stays in place. Review the proposed values and choose **New version → Create version**.
4. **Export this version**. Compare the result with [the worked example](examples/Result.xlsx). Open **History** to revisit the first version.

| Sample measure | Result |
| --- | ---: |
| English text rows × target languages | 15 × 8 |
| Automatically populated cells | 106 |
| Initial review flags | 14 |
| Flags remaining after the walkthrough | 8 |
| Illustrations in the exported example | 1 original + 8 copies |

The final eight cells have no reference for *Panel light*. They remain blank for a translator. These counts describe a controlled fixture, not production accuracy or time saved.

## What's included

- **Search and Memory** — search both languages, add a term, import a worksheet, disable or restore a source entry.
- **Audit and Review** — compare numbers, selected units, list structure and brace placeholders. Filter by language, batch-select candidates, undo and inspect proposed changes.
- **History** — revisit generated versions. A review report is a static snapshot. Edit inside the app.
- **Settings** — opt in to local encrypted persistence. By default data lasts only for the current tab.

## Scope

This is an independent portfolio implementation using invented data. It handles a single language-coded worksheet per task. It does not assess semantic accuracy, generate machine translations or support every Excel layout. Use trusted, non-sensitive samples. A workbook may retain its original metadata and other sheets. See [limits and data handling](docs/guide.md#data-handling).

## For developers

Edit the files in `src/`. Run `python build.py` from this directory to assemble the self-contained page. See [testing](docs/testing.md) for fixture generation, Node checks and the optional browser test. The [Windows launcher source](windows/launcher.c) is optional. The HTML is the application.

## About this project

Portfolio Edition 4.0.1 explores the decisions a technical writer makes when reusing translations. The project was developed with AI assistance for implementation, documentation and testing. The [case study](docs/case-study.md) explains the review rules and their limitations.
