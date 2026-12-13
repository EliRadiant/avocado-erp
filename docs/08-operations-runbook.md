# 08. Operations Runbook

## Daily
- Check intake entries submitted; reconcile weighbridge slips to system
- Confirm yesterday's production and yield posted
- Check backup success (`ls -lh sites/<site>/private/backups/`)
- Review Error Log for new entries

## Weekly
- Stock count of one tank/store (cycle count), post Stock Reconciliation
- Review farmer payables and payment run
- Review user access requests; disable leavers immediately
- Check disk space, supervisor, scheduler

## Monthly
- Restore test on staging
- Period closing: bank reconciliation, depreciation, payroll, VAT returns
- Apply security updates on staging, then production
- Review dashboards against targets

## Annually
- Fiscal year closing, permissions review, DR drill, evaluate upgrade

## Common commands
```bash
bench --site <site> migrate            # after code/DocType changes
bench --site <site> clear-cache
bench build                            # rebuild assets
bench --site <site> console            # Python shell (careful)
sudo supervisorctl restart all
bench --site <site> doctor
bench --site <site> list-apps
```

## Troubleshooting
| Problem | Check |
|---|---|
| Emails not sent | Email Queue, Email Account, scheduler enabled |
| Background jobs stuck | `bench doctor`, supervisor workers, Redis |
| Slow system | RAM/CPU, long-running reports, MariaDB buffer pool, add workers |
| "Insufficient stock" | Stock Ledger, batch, warehouse, backdated entries |
| Wrong yield | BOM quantities and scrap items; actual vs expected |

## Support procedure
1. User reports to department super user (known issue? quick guide?)
2. Super user logs ticket (Helpdesk/ERPNext Issue DocType or shared sheet)
3. IT admin triages: P1 (system down, 1 h), P2 (blocks a process, 4 h), P3 (minor, 2 days)
4. Fix on staging, test, deploy, close and note in customization register/CHANGELOG

## Contacts (fill in)
IT admin, developer, Frappe/ERPNext partner, hosting provider, accountant, internet provider.

## Useful references
- ERPNext docs: https://docs.frappe.io/erpnext
- Frappe framework docs: https://docs.frappe.io/framework
- Bench: https://github.com/frappe/bench
- Forum: https://discuss.frappe.io
