# Backups

The primary server pulls a nightly logical PostgreSQL backup. A separate Grafana database backup was checked for integrity before dashboard cleanup.

## Verification

A historical isolated PostgreSQL restore matched source table counts. The expanded history appears in the backup catalog. An independent row count and a restore of the post-activation dump remain open.

Logical dumps capture a snapshot and omit cluster-wide roles. Check restored permissions and application queries in a separate environment. See [database](database.md).
