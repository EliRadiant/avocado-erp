#!/usr/bin/env bash
# Nightly backup + off-site copy. Cron (as frappe user): 0 2 * * * /home/frappe/backup.sh >> /home/frappe/backup.log 2>&1
set -euo pipefail
SITE="factory.yourdomain.rw"
BENCH="$HOME/frappe-bench"
OFFSITE="user@backup-host:/backups/erpnext/"      # or an rclone remote: remote:erpnext-backups

cd "$BENCH"
export PATH="$HOME/.local/bin:$PATH"
bench --site "$SITE" backup --with-files
rsync -az --delete-after "$BENCH/sites/$SITE/private/backups/" "$OFFSITE"
find "$BENCH/sites/$SITE/private/backups" -type f -mtime +14 -delete
echo "$(date -Is) backup OK"
