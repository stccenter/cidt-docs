# Alerts and blind spots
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

## Watching the collectors
A separate rule covers missing collection or zero reachable targets. Two ETL checks watch for missing or overdue success timestamps after 15 minutes. The backup threshold is 26 hours. Each of these three job checks has a two-minute hold before notification routing begins.

## Limits
The down rule looks for a successful scrape in the preceding hour or an already firing incident. Long-standing failures can remain outside email. Review the complete inventory separately. The offline tests covered missing, stale and healthy heartbeats. Actual inbox receipt and total monitoring-host loss remain untested.
