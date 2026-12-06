# Collection jobs
**R002U10 (`10.192.20.22`, or “.22”) runs both CIDT collection scripts.** Every five minutes, root's cron schedule starts two Python processes on this Linux server. They read Prometheus on the same machine and write to `cidt_db` on [Zifu’s Windows workstation](workstation.md) in Research Hall 255B.

If the database stops updating, start on **.22**. Opening Omniverse or reconnecting Chrome Remote Desktop does not start either job.

## Where to look on .22
| Job | Python script | Execution log |
| --- | --- | --- |
| Metrics | `/root/cidt_etl.py` | `/var/log/cidt/cidt_etl.log` |
| Alerts | `/root/cidt_alerts_etl.py` | `/var/log/cidt/cidt_alerts_etl.log` |

Both entries use `*/5 * * * *` and `/root/anaconda3/bin/python3`. They run at minutes 00, 05, 10 and so on. Each run opens its own database connection and commits independently. One job can fail while the other succeeds.

The scripts query `http://localhost:9090/api/v1/query`. Here, `localhost` means R002U10. The destination is PostgreSQL at `129.174.112.149:5432`. The workstation checkout at `D:\DCDT\victor_code` contains readers and experiments. Editing that checkout does not update the scripts cron runs on .22.

## Follow a metrics batch
1. Prometheus tries to scrape each configured endpoint every ten seconds. The metrics job asks for the latest `up` value and separate CPU, memory, disk, load, network and uptime measurements.
2. The script extracts the IP from each endpoint and uses it to join the results. The `up` query determines which targets enter the batch.
3. It updates `server_inventory` and `server_metrics_current` by IP, then appends one `server_metrics_history` row for each target in the batch.
4. After commit, a nonempty batch updates `cidt_etl_success_seconds{pipeline="metrics"}` through Node Exporter.

**What “Synced 176 servers” means.** On December 5, five consecutive batches each included 176 distinct IPs. Only 113 endpoints responded successfully. A target with `up = 0` still gets a row. If a target disappears from the query entirely, its previous current row can remain in place. Individual measurements can also be missing after a successful commit.

## Follow an alert batch
The alerts script reads Prometheus's `ALERTS` series and appends pending and firing observations to `alert_snapshots`. It updates `cidt_etl_success_seconds{pipeline="alerts"}` after commit, including a successful poll with zero alerts.

Repeated snapshots can describe one continuing incident. For recent activity, check `alert_snapshots`. The separate `alert_history` import ended June 5 in the audited database. [Alertmanager](alerts.md) handles email separately.

## Check a suspected outage
Start with these read-only checks in an authorized shell on R002U10. Avoid running the scripts by hand during diagnosis. An extra run can append an extra batch.

```bash
systemctl is-active crond prometheus-test node_exporter
crontab -l -u root | grep -E 'cidt(_alerts)?_etl[.]py'
tail -n 25 /var/log/cidt/cidt_etl.log
tail -n 15 /var/log/cidt/cidt_alerts_etl.log
curl -fsS http://localhost:9090/-/ready
curl -fsS http://localhost:9100/metrics | grep '^cidt_etl_success_seconds'
```

Expect two success timestamps in Unix seconds. In Prometheus, query `time() - cidt_etl_success_seconds` to see the age of each in seconds. A missing series needs investigation even when the other job is fresh. The [freshness rules](alerts.md) check each pipeline separately.

Run this in `psql` connected to `cidt_db` to compare the last five metrics batches. The collector assigns UTC timestamps before commit.

```sql
SELECT "timestamp" AS batch_utc, count(*) AS rows,
       count(DISTINCT ip) AS targets,
       count(*) FILTER (WHERE up = 1) AS reachable
FROM server_metrics_history
WHERE "timestamp" >= (now() AT TIME ZONE 'UTC') - interval '1 hour'
GROUP BY "timestamp"
ORDER BY "timestamp" DESC
LIMIT 5;
```

| What you observe | Where to look next |
| --- | --- |
| Both logs stop advancing | Check the cron service and both schedule entries on .22. |
| Both jobs report database connection errors | Check the workstation, PostgreSQL service and database logs. Local scrapes may still be healthy. |
| Only one job falls behind | Check that script's log and its Prometheus query results. |
| One asset looks stale despite fresh batches | Check its row timestamp and whether its IP still appears in the target list. |
| PostgreSQL is current but the scene is stale | Trace the [Omniverse reader and asset mapping](scene.md). |

Neither writer automatically backfills missed intervals. The [September incident](gap.md) shows how a running schedule can coexist with an 18-day database gap.

## Other jobs on the same host
- `/home/prometheus/etl/test1.py` exports a CSV every minute. Its log is `/var/log/etl.log`. Cleanup runs every five minutes and removes CSVs older than five minutes. The downstream consumer is still unknown.
- `/usr/local/bin/system_metrics.sh` refreshes hardware information for Node Exporter every five minutes.
- The [nightly backup](backup.md) reads the database back to .22. It runs independently of the two writers.
