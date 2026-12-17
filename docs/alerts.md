# Alerts and blind spots

The alert results below describe the original primary path; comparable secondary alert coverage has not been verified. No verified inbox receipt should be inferred from rule behavior or a successful writer batch.
The December review found 25 low-space alerts across 13 servers. Twelve root filesystems were counted twice. A separate set of 23 device errors came from NFSv4 mounts. This led to separate rules for local capacity and remote mount errors.

## Notification policy
| Condition | Hold time | Destination |
| --- | --- | --- |
| Previously reachable target stops responding | 10 min | Email |
| Less than 5% and 10 GiB free | 15 min | Email |
| Unexpected read-only filesystem | 5 min | Email |
| Available memory below 5% | 15 min | Email |
| Projected disk exhaustion within 72 hours | 30 min | Email |
| NFS mount error | 30 min | Grouped email |
| CPU above 95%, low disk warning, clock or local filesystem warning | Varies | Dashboard |

Notifications group by alert name. The initial wait is two minutes, group updates wait 30 minutes and unresolved notifications repeat daily. Critical alerts also send recovery messages. The projection uses a six-hour linear trend. Its accuracy still needs evaluation.

**Which disk is full?** One server showed 16.37% disk use on December 12 while its root filesystem was 96.76% full. The [metrics job](pipeline.md#follow-a-metrics-batch) adds available space across the selected ext and XFS mounts before comparing it with their combined size. To check space on `/`, read that mount separately.

At 06:55 UTC each day from December 6 through 12, two hosts reached 90% combined use. Thirteen had at least one filesystem at or above 90%. On December 12 the root filesystem reached that level on all eleven additional hosts. We used 90% for comparison. The email rule above also checks free space in GiB and how long the condition lasts.

## Watching the collectors
A separate rule covers missing collection or zero reachable targets. Two ETL checks watch for missing or overdue success timestamps after 15 minutes. The backup threshold is 26 hours. Each of these three job checks has a two-minute hold before notification routing begins.

## How the assistant reads alerts
At [commit 886baad](https://github.com/VictorC55/CIDT/blob/886baad/mcp_files/server.py), get_active_alerts describes firing alerts but its SQL selects the newest stored batch without filtering alert state. The limit defaults to 50 rows. A count from that result can omit rows or include pending alerts. The history tool reads alert_history, which ends June 5 in the live database. Recent records live in alert_snapshots.

Runtime `ee2f886` changes MCP alert queries to filter firing records from the explicit latest batch. This corrects the historical selection described above when the updated server is used. Empty-success clearing passed an isolated PostgreSQL test; the live collector was not forced into an empty state. The separate [Resend branch](https://github.com/VictorC55/CIDT/tree/yahya/add-resend-alert-notifications) does not establish a second live email route.

## How often did the alerts recur?
A single alert can appear in every five-minute batch for days. On December 12 we counted 2,390,356 firing rows and 248 pending rows. Two rules accounted for 95.55% of the firing rows.

For a second count we grouped firing rows by rule, severity, IP, instance, device and mount point. We started a new episode after more than eight minutes without a matching row. The second count included 138 more firing rows.

| Rule | Firing rows | IPs | Episodes |
| --- | ---: | ---: | ---: |
| HostOutOfDiskSpace | 1,211,711 | 16 | 142 |
| HostFilesystemDeviceError | 1,072,202 | 16 | 124 |
| NFSDeviceError | 53,245 | 16 | 46 |
| DiskSpaceWarning | 30,134 | 13 | 26 |
| ClockUnsynchronized | 16,205 | 7 | 14 |
| DiskSpaceCritical | 4,636 | 2 | 4 |
| FilesystemReadOnly | 2,320 | 1 | 2 |
| DiskExhaustion72h | 41 | 1 | 2 |

The 2,390,494 firing rows yielded 360 possible episodes. A missed poll can split one continuing alert. Several devices can also report the same underlying problem. Check the [batch record](database.md#alert-batch-metadata) before treating a missing alert as a recovery.

The two collector alerts, `CIDTAlertsETLStale` and `CIDTMetricsETLStale`, each appeared once as pending. Neither appeared as firing.

In the hour around each [August drop in reachability](telemetry.md#when-did-reachability-change), only `HostOutOfDiskSpace` and `HostFilesystemDeviceError` appeared in the snapshots. The counts cover the whole hour. They do not show whether either alert began when the scrapes failed.

## Limits
The down rule looks for a successful scrape in the preceding hour or an already firing incident. Long-standing failures can remain outside email. Review the complete inventory separately. The offline tests covered missing, stale and healthy heartbeats. Actual inbox receipt and total monitoring-host loss remain untested.
