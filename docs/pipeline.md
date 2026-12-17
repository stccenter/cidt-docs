# Collection jobs

The original primary metrics and alert jobs are separate five-minute writers. An independent five-minute secondary writer records observations for approved additional addresses and preserves a separate history. The original and expanded readers remain distinct. Opening Omniverse does not start any collector.

## Where to look on .22

The primary metrics and alerts jobs commit independently; one may fail while the other succeeds. The secondary path has its own schedule, watchdog and append-only poll history. Compare freshness and completeness for each writer separately. Authorized operators should use the private runbook for service, log and database locations. Do not manually rerun a production job merely to diagnose a missing batch.

## Follow a metrics batch
1. Prometheus tries to scrape each configured endpoint every ten seconds. The metrics job asks for the latest `up` value and separate CPU, memory, disk, load, network and uptime measurements.
2. The script extracts the IP from each endpoint and uses it to join the results. The `up` query determines which targets enter the batch.
3. It updates `server_inventory` and `server_metrics_current` by IP, then appends one `server_metrics_history` row for each target in the batch.
4. After commit, a nonempty batch updates `cidt_etl_success_seconds{pipeline="metrics"}` through Node Exporter.

**What “Synced 176 servers” means.** On December 5, five consecutive batches each included 176 distinct IPs. Only 113 endpoints responded successfully. A target with `up = 0` still gets a row. If a target disappears from the query entirely, its previous current row can remain in place. Individual measurements can also be missing after a successful commit.

We repeated the Prometheus queries at the stored 06:55 UTC batch time on each day from December 6 through 12. All 1,232 reachability values agreed with PostgreSQL. Across 791 comparisons per metric, the largest differences were 0.0203 percentage points for CPU, 0.0011 for memory and 0.0001 for disk.

The script records the batch time after it queries each metric. We can check how closely the values agree at that time, but we cannot replay the exact instant of each original request. The [August CPU readings](telemetry.md#when-did-reachability-change) show why the distinction matters.

The CPU percentage averages all logical CPUs on a host. At 06:05 UTC on December 1 the host average was 4.69%, but one logical CPU averaged 100% busy over the preceding five minutes. From November 18 through December 14 we found 180 five-minute observations where at least one logical CPU reached 90%. The host average was below 20% in 178 of them. One host accounted for 166 of the 180 observations.

## Follow an alert batch
The alerts script reads Prometheus's `ALERTS` series and appends pending and firing observations to `alert_snapshots`. It updates `cidt_etl_success_seconds{pipeline="alerts"}` after commit, including a successful poll with zero alerts. The December 7 update also writes `alert_collection_batches` with a capture timestamp and record count in the same transaction as the snapshots. This records an empty successful poll explicitly. API errors, warnings and invalid response shapes do not record success.

Repeated snapshots can describe one continuing incident. For recent activity, check `alert_snapshots`. The separate `alert_history` import ended June 5 in the audited database. [Alertmanager](alerts.md) handles email separately.

## Check a suspected outage

First check the freshness and coverage of upstream scrapes, then align database batch and commit times. Compare primary metrics and alerts independently, and inspect secondary collection as a separate path. A successful empty alert poll is different from a missing batch. The workstation display is a further independent check. Use the access-controlled runbook for live procedures; a failed scrape does not establish a host outage.

### Gaps in metric collection
On December 12 we found four intervals longer than 15 minutes between successive timestamps in `server_metrics_history`. The times below include the usual five minutes between batches.

| Previous observation (UTC, 2026) | Next observation (UTC, 2026) | Minutes apart |
|---|---|---:|
| May 25 22:43:25 | May 25 23:00:02 | 16.61 |
| Jul 9 13:45:01 | Jul 9 14:20:01 | 35.00 |
| Sep 10 15:15:01 | Sep 10 15:30:02 | 15.01 |
| Sep 14 04:20:02 | Oct 2 18:10:01 | 26,749.99 |

This check finds periods when no target has a row. To check one missing machine, [compare consecutive samples for its IP](database.md#reading-a-transition).

Two shorter gaps affected both metrics and alert snapshots. PostgreSQL had no batch at 04:05 UTC on November 20 or 16:40 UTC on December 10. At both times Prometheus had an `up` sample less than ten seconds old for each of the 176 targets. Of those targets, 112 responded in November and 113 in December. The records do not explain why the batches were missing.

## Other jobs on the same host
- `/home/prometheus/etl/test1.py` exports a CSV every minute. Its log is `[operator path withheld]`. Cleanup runs every five minutes and removes CSVs older than five minutes. The downstream consumer is still unknown.
- `/usr/local/bin/system_metrics.sh` refreshes hardware information for Node Exporter every five minutes.
- The [nightly backup](backup.md) reads the database back to .22. It runs independently of the two writers.

## Explicit empty-alert batches

Runtime `ee2f886` adds `alert_collection_batches` and the `cidt_latest_alert_batch` view. Updated scene and MCP readers select this batch and filter firing alerts. A successful zero-row batch clears the previous alert set; a failed transaction leaves the previous batch available to age out. Historical snapshots remain readable through a fallback in the view.

The additive schema and collector patch were installed on .22's database write path on December 7. The old collector was backed up, its replacement compiled with the deployed interpreter, and cron was left unchanged. The workstation daemon and local MCP smoke test subsequently ran successfully at `ee2f886`. Other MCP installations need the updated reader.

Six scenarios passed using real PostgreSQL temporary tables with rollback: historical fallback, empty success, pending-alert filtering, transaction rollback, missing batch and expired empty batch. Four collector tests passed, along with nine freshness tests, eight MCP validation tests and seventeen existing semantic/freshness tests. No synthetic empty batch was inserted into production.

```sql
SELECT b.captured_at AS batch_utc, b.record_count,
       (SELECT count(*) FROM alert_snapshots a
        WHERE a.captured_at = b.captured_at) AS stored_rows
FROM alert_collection_batches b
ORDER BY b.captured_at DESC
LIMIT 1;
```

The first observed scheduled batch after deployment was **December 7, 23:45:01.394159 EST** (`2026-12-08 04:45:01.394159` UTC). The query returned `record_count = 46` and `stored_rows = 46`. This verifies the deployed writer on a nonempty poll; zero-alert behavior was tested in isolation.

## Secondary writer and expanded reads

The independent secondary writer commits current and historical observations atomically for approved endpoints. The expanded read-only view masks stale input, retains source attribution and preserves the primary entry for confirmed overlaps. The existing secondary pilot remains represented once in current state. See [secondary collection checks](telemetry-preservation.md#secondary-history-and-continuous-collection).
