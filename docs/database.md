# Database and clocks
PostgreSQL holds CIDT's processed history. It can preserve a record after Prometheus expires the corresponding raw measurement.

## Five tables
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

For a concrete example see [the controller recovery](recovery.md).
