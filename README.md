# Amount Column Check

Copy one column from a spreadsheet. Check the decimal marks, credit signs and total before moving the amounts into another app.

**[Try it in your browser](https://cenluma.itch.io/amount-column-check)** · **[Download the free ZIP](https://github.com/jgilles97-ctrl/amount-column-check/releases/download/v1.0.0/amount-column-check-1.0.0.zip)** · [Release notes](https://github.com/jgilles97-ctrl/amount-column-check/releases/tag/v1.0.0)

Choose **Run tool**, then **Try example**. You can check a column without an account or payment. If it saves you time, you can [leave an optional tip](https://cenluma.itch.io/amount-column-check) when you download.

**For private records**, download the ZIP, unzip it and open `amount-column-check.html` in a recent desktop browser with JavaScript enabled. The check runs in that one file. It needs no account, upload, add-on or internet connection.

| Original value | With USD selected |
|---|---|
| `$5` | `5.00` |
| `7,9` | `7.90` |
| `(3.09)` | `-3.09` |
| `1,234` | Held until you check the scale |
| `5.00 DR` | Held until you confirm the sign |
| `€5` | Held because the symbol conflicts with USD |

## A one-minute check

1. Choose **Try example**. Select a highlighted line number to jump to it. The example stays labeled as you edit. Choose **Clear example** before using your own figures.
2. Choose USD, EUR or GBP. Paste just the amount cells, one value per line. Leave out names, headings, invoice numbers and IDs.
3. Resolve flagged lines against the source. One flagged line holds the **whole** output until you’ve checked it.
4. Check the row count and total. Compare a few rows against the IDs you kept in your spreadsheet. Choose **Select clean column** and copy the selection. The result uses a decimal point and two places. Check the destination's decimal settings before importing.

The first three rows in the table above should add up to **USD 9.81**. Repeated amounts stay in their original positions. The checker does not change your spreadsheet.

**Can a total match even when the refund is on the wrong row?** Yes. A missing zero can shift the column without changing the sum. [Try the four-order example](https://cenluma.itch.io/amount-column-check/devlog/1856364/how-a-981-total-can-hide-a-refund-on-the-wrong-row).

## What it can read

- One currency per column. A bare number uses your selected currency. The dollar symbol means USD here. No exchange rates.
- A decimal point or comma followed by one or two digits. Both `1,234.56` and `1.234,56` work. Grouping without a fractional part stays on hold.
- A leading minus or parentheses for negative amounts. No automatic sign for CR, DR or a trailing minus. No formula evaluation or rounding. Blank lines are flagged except for one final line break.
- Up to 2,000 lines, 80 characters per line, 100,000 characters in all. Each amount can have up to 13 digits before the decimal mark. Totals use integer cents.
- **Use one column only.** Open a CSV file in your spreadsheet first. A row like `7,9` always means one amount. Pasting two comma-separated fields together can produce an incorrect value. Check against the original, including after pasting into a spreadsheet.

## Privacy and testing

The offline HTML contains its own code and styles. It does not send, log or save amounts. The web version loads from itch.io. Use made-up numbers there when testing. Clear the input after use. Your browser, extensions and clipboard may keep their own history. The optional help link opens a website without including your input.

The HTML checks a single column. For a file with duplicate invoices, conflicting dates or mixed currencies, [see a fictional cleanup and ask Cenluma for a quote](https://cenluma.com/invoice-cleanup/). Describe the layout only. Keep private records and attachments out of your first message.

AI generated the code, tests and documentation. To run the optional checks, use Node.js 20 or newer and run `node check.cjs` from this folder. The checks read the HTML and the test cases, verify the embedded code and style hashes, then exercise the parser and its limits. They use no network or extra packages.

You can run this free tool for personal or business use. It checks formatting and cannot confirm that a payment amount is correct. Verify the result before using it.
