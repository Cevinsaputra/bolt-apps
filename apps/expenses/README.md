# Expense Tracker

Drop receipts, PDFs, or bank CSVs onto `=expenses` for on-device OCR extraction, editable review, and a local SQLite spending dashboard.

## Highlights

- Persistent local SQLite storage (`storage.mode: sqlite`, `BOLT_APP_DATA_DIR`)
- User-configurable settings (`currency`, `monthly_budget`, `default_category`)
- Scoped drop and paste intake (`accepts.files` + `accepts.paste`)
- Local capabilities (`ocr`, `extract_text`, `local_ai`)

## Verify

```bash
./bolt-apps lint apps/expenses --allow-tier3
./bolt-apps verify apps/expenses
```
