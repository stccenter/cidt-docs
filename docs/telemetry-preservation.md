# Secondary collection

The secondary Prometheus inventory overlaps the primary inventory. A separate writer adds approved endpoints without merging or backfilling older history.

## Collection check

The 24-hour writer log check found all 288 expected five-minute batches, with 80 observations per batch and no duplicate slots. The primary entries remained present and the watchdog passed. This was a log check. An independent database row count remains open.

Some secondary scrapes failed throughout the observation period. That does not establish a machine outage or identify the dashboard’s unconfirmed category.

## Recovery

The backup catalog includes the expansion history. A catalog entry alone does not verify restoration. See [backups](backup.md) for the remaining checks.

## Connection

The secondary writer uses a scoped account. The Grafana connection has separately verified TLS. This does not establish that every collector connection requires TLS. See [database](database.md).
