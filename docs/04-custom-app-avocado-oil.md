# 04. Custom App: `avocado_oil`

Only build what standard ERPNext cannot do (see gap list in doc 01). Keep all code in this app, in Git.

## 1. Create the app
```bash
cd ~/frappe-bench
bench new-app avocado_oil            # answer prompts (title, publisher, license)
bench --site factory.localhost install-app avocado_oil
bench --site factory.localhost set-config developer_mode 1   # DEV/STAGING ONLY
cd apps/avocado_oil && git init && git add . && git commit -m "Initial app"
```
Push to a private GitHub/GitLab repo. Production later installs with `bench get-app <repo-url>`.

## 2. Customizations, simplest first
| Need | Method |
|---|---|
| Extra fields (farm GPS, dry matter %, lot code) | Custom Field, exported as **fixtures** in hooks.py |
| Field rules/validation | Client Script / Server Script, or app Python code |
| New data screen | Custom DocType (in the app) |
| Reports | Script Report in the app |
| Calculations on save | `doc_events` hooks |
| External systems | Whitelisted API methods + background jobs |

### Fixtures example (`avocado_oil/hooks.py`)
```python
fixtures = [
    {"dt": "Custom Field", "filters": [["module", "=", "Avocado Oil"]]},
    {"dt": "Property Setter", "filters": [["module", "=", "Avocado Oil"]]},
    {"dt": "Role", "filters": [["name", "in", ["Intake Clerk", "Lab Technician"]]]},
]
doc_events = {
    "Purchase Receipt": {"validate": "avocado_oil.intake.validate_intake"}
}
```
Export with `bench --site factory.localhost export-fixtures`.

## 3. Recommended custom components
### 3.1 Fruit Intake (DocType, submittable)
Fields: supplier, date/time, vehicle plate, variety, gross weight, tare weight, **net weight (calculated)**, dry matter %, grade, rejected kg, accepted kg, price per kg (from price list x dry matter rule), amount, linked Purchase Receipt, intake clerk, QR code.
Behavior: on submit, create Purchase Receipt (accepted qty) and a rejection note; print intake slip.

### 3.2 Pricing rule hook
Server-side function reading a "Dry Matter Price Table" (child table: range -> price adjustment). Unit-test it.

### 3.3 Weighbridge integration
Options: (a) clerk types weight manually (start here); (b) small local service on the weighbridge PC reading serial output and calling the ERPNext REST API with an API key; (c) browser-based Web Serial in Chrome. Start with (a), add (b) after go-live.

### 3.4 Farmer payments / mobile money
- Standard: Payment Entry per farmer; Payment Request or bulk payment via bank file.
- Custom (phase 2): a payment run DocType that groups unpaid Purchase Invoices per farmer, exports/submits to MTN MoMo or Airtel Money, writes back status. Check the providers' business API requirements, sandbox access and fees first.
- Send SMS notification of intake and payment (Notification doctype + SMS gateway).

### 3.5 Traceability report (Script Report)
Forward: input a **finished goods batch**, output bottling Work Order -> bulk oil batch -> crude oil batch -> intake lots -> farmers and dates.
Backward/recall: input a **farmer or intake date**, output all affected batches and customers (via Delivery Notes).
Implementation: walk Stock Entry Detail / Serial and Batch Bundle links between consumed and produced batches. Test against 3 real recalls scenarios before go-live.

### 3.6 Certificate of Analysis print format
Pulls Quality Inspection readings for the batch; shipped with each export lot.

### 3.7 Offline field intake
Evaluate (1) Frappe mobile app / PWA with limited offline, (2) a paper slip then data entry at the factory, (3) a purpose-built PWA calling the API with a local queue. Choose by connectivity at collection points.

## 4. Coding standards
- Python formatted with ruff/black; JS with prettier; pre-commit hooks (frappe app template includes them).
- Tests: `bench --site factory.localhost run-tests --app avocado_oil`; every pricing/traceability function needs unit tests.
- Branching: `main` (production), `develop`, feature branches, pull requests with review.
- Version tags: `v1.0.0` etc.; maintain CHANGELOG.md.
- Permissions: use `frappe.has_permission`; never bypass with `ignore_permissions` without a comment.
- Secrets in `site_config.json` or environment, never in Git.

## 5. Customization register (maintain this table)
| ID | Description | Type | Owner | Date | Tests |
|---|---|---|---|---|---|
| C-001 | Fruit Intake DocType | DocType | | | |
| C-002 | Dry matter pricing | Server code | | | |
| C-003 | Traceability report | Script Report | | | |

## 6. App README template (`apps/avocado_oil/README.md`)
```
# avocado_oil
Custom Frappe app for the avocado oil factory on ERPNext v16.
## Install
bench get-app <git-url> && bench --site <site> install-app avocado_oil
## Contents
Fruit Intake, Dry Matter Pricing, Traceability Report, CoA print format.
## Develop
bench --site <site> set-config developer_mode 1
bench --site <site> run-tests --app avocado_oil
## Release
Update CHANGELOG.md, tag version, deploy per docs/06.
```
