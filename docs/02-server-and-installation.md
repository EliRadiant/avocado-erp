# 02. Server and Installation (ERPNext v16)

Requirements below reflect the community install guides for v16 at time of writing. **Always confirm against the official docs** (https://docs.frappe.io, https://github.com/frappe/bench) before installing.

## 1. Requirements
| Item | v16 |
|---|---|
| OS | Ubuntu 22.04+/24.04 LTS or Debian 12+ (Ubuntu 24.04 LTS recommended) |
| Python | 3.14 |
| Node.js | 24 (with Yarn) |
| Database | MariaDB (utf8mb4) |
| Cache/queue | Redis |
| PDF | wkhtmltopdf (patched Qt build 0.12.6.1) |
| Other | Git, supervisor, nginx (production) |
| Hardware (small factory) | 4 vCPU, 8 GB RAM, 100 GB SSD minimum; 8 GB+ RAM for production |

## 2. Environments
| Environment | Use |
|---|---|
| Development | Developer laptop/VM: `bench start` |
| Staging | Mirrors production, UAT and training |
| Production | `bench setup production` with nginx + supervisor |

Never install different ERPNext major versions on the same server.

## 3. Install steps (Ubuntu 24.04)
Create a non-root user first:
```bash
sudo adduser frappe && sudo usermod -aG sudo frappe
su - frappe
```
### 3.1 System packages
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential pkg-config redis-server \
  mariadb-server libmariadb-dev supervisor nginx \
  xvfb libfontconfig fontconfig
```
### 3.2 Python 3.14 using uv
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
source ~/.bashrc
uv python install 3.14 --default
```
### 3.3 wkhtmltopdf (patched Qt)
Download the 0.12.6.1-2 package matching your OS from the wkhtmltopdf releases page, then:
```bash
sudo apt install -y ./wkhtmltox_0.12.6.1-2.jammy_amd64.deb   # use the file for your OS/arch
wkhtmltopdf --version   # must say "with patched qt"
```
### 3.4 MariaDB
```bash
sudo mariadb-secure-installation
sudo nano /etc/mysql/mariadb.conf.d/50-frappe.cnf
```
Contents:
```ini
[mysqld]
character-set-client-handshake = FALSE
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci

[mysql]
default-character-set = utf8mb4
```
```bash
sudo systemctl restart mariadb
```
### 3.5 Node 24 + Yarn
```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g yarn
```
### 3.6 Install Bench and create the bench
```bash
uv tool install frappe-bench
bench init frappe-bench --frappe-branch version-16 --python python3.14
cd frappe-bench
```
If `bench: command not found`, add `~/.local/bin` to PATH (`uv tool update-shell`) and re-login.

### 3.7 Create site and install apps
```bash
bench new-site factory.localhost --admin-password 'CHANGE_ME'
bench get-app --branch version-16 erpnext       # source: github.com/frappe/erpnext
bench get-app --branch version-16 hrms          # HR and payroll
bench --site factory.localhost install-app erpnext
bench --site factory.localhost install-app hrms
bench --site factory.localhost enable-scheduler
bench use factory.localhost
bench version --format table
bench start       # dev only: http://factory.localhost:8000
```
Complete the **Setup Wizard** at first login: language, country **Rwanda**, currency **RWF**, timezone **Africa/Kigali**, company name/abbreviation, fiscal year.

## 4. Alternative: Docker
Use `frappe_docker` (https://github.com/frappe/frappe_docker) if your team prefers containers. Pin image tags to a version-16 release.

## 5. Production setup
See docs/06. Summary:
```bash
sudo bench setup production frappe
bench --site factory.yourdomain.rw add-to-hosts   # dev only
sudo bench setup lets-encrypt factory.yourdomain.rw
```

## 6. Troubleshooting
| Symptom | Fix |
|---|---|
| `bench: command not found` | Run as frappe user; fix PATH; do not use `sudo bench` unless instructed |
| Python 3.14 venv error | `sudo apt install pkg-config libmariadb-dev`; verify `python3.14 --version` |
| PDF print blank/ugly | wkhtmltopdf not the patched Qt build |
| Assets missing | `bench build` then `bench clear-cache` |
| Redis connection errors | `sudo systemctl status redis-server`; `bench doctor` |
| Site not found | `bench use <site>` or open via the correct hostname |
