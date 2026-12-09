# Database and clocks
PostgreSQL holds CIDT's processed history. It can preserve a record after Prometheus expires the corresponding raw measurement.

## Where the database lives
PostgreSQL 18.4 runs on [Zifu’s Windows workstation](workstation.md), `DESKTOP-RBVO7LD` in Research Hall 255B. This PC has 64 GB of RAM and also runs Omniverse. The [collectors on .22](pipeline.md) write to `cidt_db` at `129.174.112.149:5432`. The 2 TB volume labeled Extreme SSD holds the live database. Its data directory is `F:\cidt` and PostgreSQL writes logs to `F:\cidt\log`. The nightly copy lives on .22. For a missing batch, compare the Windows log with the collector log using the same time zone.

## Original five tables
| Table | Purpose | First restore |
| --- | --- | ---: |
| server_inventory | Asset identity and mapping | 176 |
| server_metrics_current | Latest stored observation per IP | 176 |
| server_metrics_history | Five-minute samples | 8,859,488 |
| alert_snapshots | Periodic alert observations | 2,298,850 |
| alert_history | Earlier historical import | 142,443 |

The counts describe the December 5 backup. The older alert history stopped on June 5 in the audited database. For recent alerts use the snapshot table and filter by alert state.

## Which clock are we reading?
The Python writer uses UTC. The history column stores a timestamp without a time zone. Interpret these values as UTC before converting to local time. On December 3, 16:50 UTC was 11:50 Eastern. September's incident occurred during daylight saving time.

## Reading a transition
Compare each observation with the previous one for the same IP, ordered by timestamp and ID. Keep both sides of the transition and calculate the time between them. A missing interval widens uncertainty. The first down sample gives a bound on when monitoring noticed a change.

For a concrete example, see the December 3 recovery timeline in the [change log](changes.md#december-3-2026).

## Alert batch metadata

The December 7 migration adds `alert_collection_batches(captured_at, record_count)`. Each successful poll has a row even when no alerts are returned. `cidt_latest_alert_batch` is a view selecting the newest explicit batch or legacy snapshot timestamp. Neither object changes the historical row counts listed above. New nightly full-database dumps include the batch metadata; the older five-table restore did not test this addition.
