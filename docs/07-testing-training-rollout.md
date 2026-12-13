# 07. Testing, Training and Rollout

## 1. UAT scenarios (sign off each)
| ID | Scenario | Expected | Pass |
|---|---|---|---|
| UAT-01 | Register new farmer | Supplier saved with ID, phone, location | |
| UAT-02 | Receive 1,000 kg fruit, dry matter 25% | Purchase Receipt, batch created, intake slip printed | |
| UAT-03 | Reject part of a delivery | Rejected qty to quarantine warehouse | |
| UAT-04 | Pay farmer | Invoice + Payment Entry, supplier ledger correct | |
| UAT-05 | Run production batch | Fruit consumed, oil + pomace produced, yield % shown | |
| UAT-06 | Lab test on oil batch | Quality Inspection saved; failed test blocks release | |
| UAT-07 | Transfer oil to Tank 02 | Tank stock correct | |
| UAT-08 | Bottle 500 L into 500 ml | Finished batch created, packaging consumed | |
| UAT-09 | Sell and deliver with batch | Delivery Note shows batch; invoice correct | |
| UAT-10 | Mock recall | Trace finished batch to farmers < 5 minutes | |
| UAT-11 | Permissions | Each role sees only allowed menus/actions | |
| UAT-12 | Backup/restore | Restore on staging works | |
| UAT-13 | Reports | Daily yield, stock, payables match manual calc | |

Defect log columns: ID, description, severity, owner, status, retest date.
**Sign-off page:** Factory Manager, Accountant, Production, Warehouse, IT: name, date, signature.

## 2. Training plan
| Audience | Content | Duration |
|---|---|---|
| Intake clerks | Farmer register, intake, slips, corrections | 0.5-1 day |
| Lab techs | Quality Inspection templates, results | 0.5 day |
| Production | Work Orders, Job Cards, yields | 1 day |
| Warehouse | Stock Entry, batches, tanks, counts | 1 day |
| Sales/Accounts | Orders, invoices, payments, reports | 1-2 days |
| Managers | Dashboards, approvals | 0.5 day |
| IT admin | Users, backups, updates, troubleshooting | 2 days |
Use the staging site with training data. Prepare one-page quick guides with screenshots per role and a short video for each key task. Appoint **super users** (1-2 per department) as first-line support.

## 3. Go-live checklist
- [ ] UAT signed off, critical defects closed
- [ ] Production hardened and backed up (doc 06)
- [ ] Master data and opening balances loaded and signed off
- [ ] Users created, trained, roles verified
- [ ] Printers, scales, scanners tested on site
- [ ] Support rota and escalation contacts published
- [ ] Rollback plan agreed (paper process, old spreadsheets kept read-only)

## 4. Rollout
1. **Parallel run (2-4 weeks):** old and new in parallel; reconcile weekly.
2. **Cut-over:** stop old system, official start.
3. **Hypercare (2-4 weeks):** daily check-ins, quick fixes, issue log.
4. **Review:** measure against success criteria (doc 01); plan phase 2 (mobile money, weighbridge, dashboards).
