#!/usr/bin/env bash
# Reference install for ERPNext v16 on Ubuntu 24.04 LTS. READ before running; run as the 'frappe' user (sudo-enabled).
# Verify versions against official docs first. Test on a fresh VM.
set -euo pipefail

SITE_NAME="${SITE_NAME:-factory.localhost}"
read -rsp "MariaDB root password: " DB_ROOT_PASS; echo
read -rsp "ERPNext Administrator password: " ADMIN_PASS; echo

sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential pkg-config redis-server mariadb-server \
  libmariadb-dev supervisor nginx xvfb libfontconfig fontconfig

# wkhtmltopdf (patched qt): download the right .deb for your OS first, then:
# sudo apt install -y ./wkhtmltox_0.12.6.1-2.jammy_amd64.deb

sudo tee /etc/mysql/mariadb.conf.d/50-frappe.cnf >/dev/null <<'CNF'
[mysqld]
character-set-client-handshake = FALSE
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
[mysql]
default-character-set = utf8mb4
CNF
sudo systemctl restart mariadb
echo ">> Run 'sudo mariadb-secure-installation' manually if not done yet."

curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g yarn

curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.local/bin:$PATH"
uv python install 3.14
uv tool install frappe-bench

[ -d "$HOME/frappe-bench" ] || bench init "$HOME/frappe-bench" --frappe-branch version-16 --python python3.14
cd "$HOME/frappe-bench"

bench new-site "$SITE_NAME" --db-root-password "$DB_ROOT_PASS" --admin-password "$ADMIN_PASS"
bench get-app --branch version-16 erpnext
bench get-app --branch version-16 hrms
bench --site "$SITE_NAME" install-app erpnext
bench --site "$SITE_NAME" install-app hrms
bench --site "$SITE_NAME" enable-scheduler
bench use "$SITE_NAME"
echo "Done. Start dev server: cd ~/frappe-bench && bench start  -> http://$SITE_NAME:8000"
