# Database

PostgreSQL holds CIDT's processed history. It can preserve a record after Prometheus expires the corresponding raw measurement.

Three [collection jobs](pipeline.md) write to the workstation. The original tables still supply Omniverse. A separate view adds secondary observations.

## Original tables

| Table | Purpose | Dec 5 restore | Dec 12 check |
| --- | --- | ---: | ---: |
| server_inventory | Asset identity and mapping | 176 | — |
| server_metrics_current | Latest observation per IP | 176 | — |
| server_metrics_history | Five-minute samples | 8,859,488 | 9,210,432 |
| alert_snapshots | Periodic alert observations | 2,298,850 | 2,390,604 |
| alert_history | Earlier historical import | 142,443 | 142,443 |

The first count comes from the [December 5 restore](backup.md). On December 12 we counted the three history tables on the workstation. PostgreSQL estimated zero rows for `alert_history`. Counting the rows directly gave the same 142,443 as the restore.

The metrics start on May 25. The two alert sources overlap for about eight minutes on June 5, when the older import ends. For recent alerts, [check the latest batch and its alert states](alerts.md#assistant-queries).

## Timestamps

The Python writer uses UTC. The history column stores a timestamp without a time zone. Interpret these values as UTC before converting to local time. On December 3, 16:50 UTC was 11:50 Eastern. September's incident occurred during daylight saving time.

## Reading a transition

Compare each observation with the previous one for the same IP, ordered by timestamp and ID. Keep both sides of the transition and calculate the time between them. A missing interval widens uncertainty. The first down sample gives a bound on when monitoring noticed a change.

On December 12 we compared samples one second to eight minutes apart. We found 37 changes from up to down and 37 from down to up. The 36 failures in [two August batches](telemetry.md#reachability) each had a recovery at the next check. The median interval was 4.39 minutes, the mean 4.55 and the longest 4.76.

The remaining two changes belonged to the OpenStack controller. Its scrape failed on October 25 at 05:40 UTC. The [December 3 recovery](changes.md#december-3-2026) appears at 16:50 UTC.

On November 20 the whole fleet went ten minutes between batches. The 04:00 and 04:10 UTC batches each held 176 rows, with `up = 0` for the controller in both. That interval exceeded the eight-minute limit for pairing observations. What happened between checks remains unknown.

Prometheus saw the controller about 42 seconds after boot. The five-minute collector recorded it later.

## Alert batches

The December 7 migration adds `alert_collection_batches(captured_at, record_count)`. Each successful poll has a row even when no alerts are returned. `cidt_latest_alert_batch` is a view selecting the newest explicit batch or legacy snapshot timestamp. Neither object changes the historical row counts listed above. New nightly full-database dumps include the batch metadata; the older five-table restore did not test this addition.

## Secondary tables

| Object | Purpose |
| --- | --- |
| Secondary current | Latest available approved secondary observation; the existing pilot is not duplicated. |
| Secondary history | Append-only observations keyed by poll slot and monitored address; failures and unknowns are retained explicitly. |
| Address registry | Approved addresses, overlap reconciliation and provisional or verified identity status. |
| Poll state | Records progress and lets the writer avoid duplicate committed polls. |
| Expanded read-only view | Combines 176 primary and 80 additional secondary addresses without replacing primary records or merging historical tables. |

Keep scrape sample time, query evaluation, stored poll slot and record availability separate. CPU rates describe an input window rather than an instantaneous raw sample. The expanded read view masks aged values; absence and a failed scrape are distinct. The [offline benchmark](cidt-bench.md) applies separate frozen cutoffs instead of reading the live view.

## Grafana connectivity

PostgreSQL 18.4 supports TLS with a minimum of TLS 1.2. The Grafana session was independently verified as TLS 1.3 with AES-256-GCM-SHA384. Grafana verifies the server certificate and uses SCRAM-SHA-256 with a restricted reporting account, source-address restrictions and a three-connection limit.

TLS was enabled by configuration reload without restarting PostgreSQL. Both collection pipelines continued updating afterward. Other connections may still use different transport settings. Operational configuration and key storage details belong in restricted records.
