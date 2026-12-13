# 01. Requirements and Scope

## 1. Process-to-module mapping
| Factory process | ERPNext module / DocType | Fit |
|---|---|---|
| Farmers / suppliers | Buying > Supplier, Supplier Group, Address, Contact | Standard |
| Fruit weighbridge intake | Purchase Receipt (+ custom Fruit Intake) | Partial: custom |
| Dry matter / quality test on intake | Stock > Quality Inspection (+ Template) | Standard |
| Fruit payment to farmers | Purchase Invoice, Payment Entry | Standard (mobile money: custom) |
| Pressing/extraction batches | Manufacturing > BOM, Work Order, Job Card, Stock Entry (Manufacture) | Standard |
| Oil yield, by-products (pomace, water) | BOM with Scrap / Secondary Items | Standard |
| Lab tests (acidity, peroxide, moisture) | Quality Inspection on Batch | Standard |
| Bulk oil tanks | Warehouse (one per tank) + Batch | Standard |
| Bottling, labels, cartons | Item, BOM, Work Order | Standard |
| Lot traceability | Batch, Serial and Batch Bundle, Batch-Wise Balance History | Standard + custom report |
| Sales, export docs | Selling: Quotation, Sales Order, Delivery Note, Sales Invoice | Standard |
| Procurement | Material Request, Purchase Order | Standard |
| Maintenance | Assets > Asset Maintenance | Standard |
| Accounting, payroll, HR | Accounts, HRMS app | Standard (+ Rwanda tax setup) |
| Dashboards | Number Cards, Dashboard Charts, Script Reports | Standard |
| Recall procedure | Traceability report (custom) | Custom |

## 2. Gap list (candidates for the custom app)
- Weighbridge integration (scale output to intake form)
- Per-farmer intake slip printing with QR code
- Dry matter % based price adjustment
- Farmer payment via mobile money (MTN MoMo / Airtel Money): verify API availability and fees
- Rwanda statutory requirements: VAT, RRA EBM electronic invoicing, PAYE, RSSB. **Confirm current rules with RRA/RSSB and your accountant.**
- Offline intake at collection points (field PWA or Frappe mobile)

## 3. Discovery checklist
- [ ] Current forms, spreadsheets, price lists, sample reports collected
- [ ] Process maps drawn: intake, production, QC, bottling, dispatch
- [ ] Item list (fruit varieties, oil grades, packaging, spare parts)
- [ ] Unit conversions defined (kg, L, bottle sizes, density kg/L)
- [ ] Roles and approval rules listed
- [ ] Reports management needs (daily yield, cost per litre, farmer balances)
- [ ] Rules: fruit pricing formula, rejection criteria, payment cycle
- [ ] Hardware inventory: scales, printers, scanners, tablets, internet
- [ ] Compliance needs (HACCP/ISO 22000, export buyers' traceability asks)

## 4. Success criteria (examples)
- Any bottle lot traced back to farmers in under 5 minutes
- Daily yield report available by 8:00 next morning
- Farmer payment statements generated without spreadsheets
- Stock records match physical counts within agreed tolerance
