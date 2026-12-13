# 03. Company Setup and Configuration

Do these on **staging first**, in this order.

## 1. Company and accounting
1. Company: legal name, abbreviation, country Rwanda, default currency RWF.
2. Chart of Accounts: start from the standard template and adapt with your accountant (raw material, WIP, finished goods, farmer payables, export revenue, VAT accounts).
3. Fiscal year, cost centers (Intake, Production, Bottling, Sales, Admin).
4. Taxes: VAT template, withholding if applicable. **Verify rates and EBM invoicing obligations with RRA / your accountant.**
5. Mode of Payment: Cash, Bank, Mobile Money.
6. Multi-currency: enable if you export (USD/EUR price lists).

## 2. Users, roles and permissions
| Role (create/assign) | Access |
|---|---|
| Intake Clerk | Create Purchase Receipt / Fruit Intake; read Supplier |
| Lab Technician | Quality Inspection |
| Production Supervisor | Work Order, Stock Entry (Manufacture), Job Card |
| Warehouse Manager | Stock Entry, Delivery Note, Stock Reconciliation |
| Sales Officer | Quotation, Sales Order, Customer |
| Accountant | Accounts roles, Payment Entry |
| Factory Manager | Reports, approvals, read all |
| System Manager | IT admin only (max 2 people) |

Use **Role Permission Manager**, **User Permissions** (restrict by warehouse/company) and enable **document submission/cancel** only for senior roles. Enforce 2FA for admins (System Settings).

## 3. Master data
### 3.1 Suppliers (farmers/cooperatives)
- Supplier Group: Farmers, Cooperatives, Packaging Vendors, Service Providers
- Fields to add (Custom Fields): National ID, farm location, GPS, phone for mobile money, cooperative, certifications (organic, GlobalG.A.P.)

### 3.2 Warehouses (tree)
```
Factory
  Raw Fruit Store
  Production Floor (WIP)
  Bulk Oil Tanks
    Tank 01 ... Tank NN
  Packaging Store
  Finished Goods Store
  By-products (pomace)
  Rejected / Quarantine
```

### 3.3 Items
| Item | Type | Batch? | UOM |
|---|---|---|---|
| Avocado Fruit Hass / Fuerte | Raw material | Yes | Kg |
| Crude Avocado Oil | Semi-finished | Yes | Litre (also Kg) |
| Refined/Extra Virgin Avocado Oil (bulk) | Semi-finished | Yes | Litre |
| Avocado Oil 250ml / 500ml / 1L | Finished | Yes | Nos |
| Pomace | By-product | Yes | Kg |
| Bottles, caps, labels, cartons | Raw material | Optional | Nos |

Set **Has Batch No = Yes** (and expiry/shelf life) on every item needing traceability. Define UOM conversions (litre to kg using density, about 0.91 kg/L, **confirm with your lab**).

### 3.4 Quality
- Quality Inspection Templates:
  - **Intake**: dry matter %, defects %, size grade, maturity
  - **Oil**: free fatty acid/acidity, peroxide value, moisture, colour, flavour
- Attach templates to Items and set inspection required on Purchase Receipt / Delivery / manufacturing as needed.
- Quality Procedures and Quality Goals for HACCP/ISO alignment.

### 3.5 Manufacturing
1. Workstations (washing, crushing, malaxer, decanter, separator, filtration, bottling) with hourly cost.
2. Operations (Washing, Pressing, Filtering, Bottling).
3. **BOM**: Fruit (input) -> Crude Oil (output) with **Scrap/By-product** lines for pomace and water; set expected yield (e.g., kg fruit per L oil from your trials).
4. BOM for bottling: Bulk oil + bottle + cap + label + carton -> finished good.
5. Manufacturing Settings: allow overproduction %, backflush raw materials on "Material Transferred for Manufacture" or "BOM", enable **Job Cards**.

### 3.6 Selling and buying
- Price Lists: Farmer Buying Price (per kg, by grade), Wholesale, Export.
- Customer Groups, Territories, Payment Terms.
- Print formats: intake slip, delivery note, invoice, certificate of analysis (Print Format Builder).

## 4. Standard process flows
**Fruit intake**: Purchase Receipt (weights, supplier, grade, batch) -> Quality Inspection -> accept/reject -> Purchase Invoice -> Payment Entry (farmer).

**Production**: Material Request/Stock Entry (fruit to floor) -> Work Order -> Job Cards -> Stock Entry (Manufacture) producing crude oil batch + pomace -> Quality Inspection -> transfer to tank warehouse.

**Bottling**: Work Order with bottling BOM consuming bulk oil batch -> finished goods batch (lot code on label).

**Sales**: Quotation -> Sales Order -> Delivery Note (batch selected) -> Sales Invoice -> Payment.

**Traceability**: Reports: *Batch-Wise Balance History*, *Stock Ledger*, and Batch view (Stock > Batch) with the custom trace report (doc 04).

## 5. Reports and dashboards
Number Cards and Dashboard Charts: fruit received today, oil produced, yield %, stock by tank, receivables, payables to farmers. Use Report Builder or Script Reports; optionally add Metabase on read-only DB credentials.

## 6. Configuration sign-off checklist
- [ ] One sample item of each type created
- [ ] Full dry run (intake to sale) completed on staging
- [ ] Permissions tested with each role
- [ ] Print formats approved
- [ ] Accountant validated posting entries (GL)
