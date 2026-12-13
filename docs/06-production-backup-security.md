# 06. Production, Backup, Security, Upgrades

## 1. Production deployment
Dedicated server or VM (cloud or on-premise). Choose based on internet reliability; if the connection is poor, on-premise with off-site backups is safer.
```bash
cd ~/frappe-bench
bench get-app <your-git-url>/avocado_oil
bench --site factory.yourdomain.rw install-app avocado_oil
bench --site factory.yourdomain.rw set-config developer_mode 0
sudo bench setup production frappe      # supervisor + nginx
bench --site factory.yourdomain.rw scheduler enable
sudo bench setup lets-encrypt factory.yourdomain.rw   # HTTPS, needs public DNS
sudo supervisorctl status
```
Email: configure Email Account (outgoing SMTP) and Email Domain. Test password reset.

## 2. Security checklist
- [ ] HTTPS only; HTTP redirects to HTTPS
- [ ] Firewall (ufw): allow 22, 80, 443 only; MariaDB and Redis not exposed
- [ ] SSH key login, disable root and password login; fail2ban
- [ ] Strong admin password; 2FA for System Managers
- [ ] Least-privilege roles (doc 03); review quarterly
- [ ] Disable developer mode, remove demo data/test users
- [ ] Audit: Version/Activity Log kept; enable Document Versioning on key DocTypes
- [ ] OS security updates (unattended-upgrades), scheduled maintenance window
- [ ] Personal data (farmers/employees) handled per Rwanda's data protection law: limit access, document purpose and retention

## 3. Backups (3-2-1: 3 copies, 2 media, 1 off-site)
ERPNext auto-backs up daily by default; do not rely on that alone.
```bash
bench --site factory.yourdomain.rw backup --with-files
```
Files land in `sites/<site>/private/backups/`. Use `scripts/backup.sh` (cron, nightly) to also copy off-site (rsync/rclone to cloud or another office).
- Keep: 7 daily, 4 weekly, 12 monthly.
- **Test restore monthly** on staging:
```bash
bench --site restore.localhost restore <db.sql.gz> --with-public-files <public.tar> --with-private-files <private.tar>
```
- Document RPO/RTO (e.g., lose at most 24h, restore in 4h).

## 4. Monitoring
- `bench doctor`, supervisor status, disk space, RAM
- Uptime monitoring (UptimeRobot or similar), Sentry for errors, optional Grafana/Prometheus
- Review Error Log and Scheduled Job Log (in ERPNext) weekly

## 5. Updates and upgrades
**Minor updates (security/bug fixes within version-16):**
1. Announce downtime. 2. Backup. 3. Run on staging first. 4. Production:
```bash
bench --site factory.yourdomain.rw backup --with-files
bench update            # pulls, migrates, builds, restarts
```
5. Smoke test (intake, production, invoice, print).

**Major upgrade (e.g., v16 to v17):** treat as a project: read release notes, clone production to staging, upgrade there, fix custom app compatibility, UAT, schedule go-live.
Never run `bench update` on production without a fresh backup and a staging test.

## 6. Disaster recovery plan
| Scenario | Action |
|---|---|
| Server dies | Provision new server, run install doc 02, restore latest backup, repoint DNS |
| Corrupt data / bad import | Restore backup to staging, extract/fix, or roll back |
| Ransomware | Isolate, rebuild from off-site backup |
| Internet down | If cloud-hosted, fall back to paper intake slips and enter later; consider local server |
