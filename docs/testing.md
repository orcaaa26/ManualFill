# Reproducing the checks

Open ManualFill.html directly for normal use. The developer checks below require a separate development environment.

## Core logic and XLSX interoperability

From the repository root, use Python 3.10+ and Node 24. The Node test uses xml-js as a small DOM adapter and stubs UI elements. It does not test visual rendering.

```sh
python build.py
npm install --no-save xml-js@1.6.11
node tests/run.cjs
python -m pip install openpyxl pillow
python tests/verify.py
```

To regenerate the example inputs, install XlsxWriter and run `python examples/make.py`, then rebuild the HTML. To regenerate the output on a disposable checkout, run `WRITE_SAMPLE=1 node tests/run.cjs` in a POSIX shell. This overwrites examples/Result.xlsx. Use the walkthrough in the English UI and export a report to recreate examples/Review.html.

## Browser automation

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
python tests/verify.py browser-result.xlsx
```

The workflow in .github/workflows/test.yml checks for a stale generated page and runs both test paths on a GitHub runner if enabled. The installed test dependencies are not required to use the application.

## Manual checks before release

- Open the extracted page from a local path with spaces and Unicode characters in Chrome and Edge.
- Switch languages and test zoom, window resizing, keyboard focus and drag-and-drop.
- Inspect the eight target images, both RTL columns and the untouched source sheet in Excel.
- Enable local encryption with a disposable password, lock the app and reopen it at the same path.
- Verify the optional Windows launcher alongside the HTML. If the launcher is unavailable, open the HTML directly.
