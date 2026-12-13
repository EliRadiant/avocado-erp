# 05. Data Migration

## 1. Principles
- Clean data in spreadsheets first; migrate **masters** before **transactions**.
- Migrate to staging, validate, then repeat the final load on production at go-live.
- Do not migrate years of history. Bring: master data, open balances, current stock, open orders.

## 2. Order of import
1. Chart of Accounts adjustments, cost centers
2. Supplier Groups, Suppliers (farmers), Addresses/Contacts
3. Customers, Territories
4. Item Groups, UOMs, Items, Price Lists, Item Prices
5. Warehouses
6. Employees (HRMS), salary structures
7. **Opening balances**: Opening Invoices Creation Tool (open payables to farmers, receivables), Journal Entry for bank/cash/equity
8. **Opening stock**: Stock Reconciliation (Purpose: Opening Stock), with batch numbers, per warehouse/tank
9. Open Purchase/Sales Orders (optional)
10. Assets (Asset Opening)

## 3. How to import
Use **Data Import** (search "Data Import" in awesomebar): select DocType, download template, fill CSV/XLSX, upload, **Dry run** first (validate), then Start Import. Keep a log of each import: file name, row count, date, person, errors.

## 4. Validation after import
| Check | Method |
|---|---|
| Record counts | Compare to source spreadsheet |
| Trial Balance | Opening balances equal accountant's closing balances |
| Stock value | Stock Balance report vs physical count |
| Supplier balances | Accounts Payable report vs farmer ledger |
| Spot checks | 20 random records fully compared |

## 5. Cut-over plan
1. Freeze transactions in the old system (agreed time).
2. Final stock count and cash/bank reconciliation.
3. Import opening balances/stock on production.
4. Verify and sign off (Factory Manager + Accountant).
5. Open system to users.
