# Change log
Dates refer to the deployment investigation. The pages describe a snapshot of the project and do not update automatically.

## December 5, 2026
- Traced both scheduled writers to the monitoring host. Confirmed the Windows database destination and verified the UTC convention.
- Matched the September gap to a consecutive run of failed jobs. Added post-commit timestamps, two ETL freshness checks and a backup check.
- Restored the first manual database copy in isolation and compared all five table counts. An unattended run remains to be checked.

## December 4, 2026
- Separated dashboard warnings from email, reduced repeats and excluded duplicate root readings. Eleven monitoring rules passed evaluation before the three job checks were added.
- Removed the stale VictoriaMetrics remote writer after repeated connection failures and an empty local data directory. No historical remote archive was verified.

## December 3, 2026
- Verified the monitoring host. Extended local Prometheus retention from 15 days to one year. Existing history remained queryable.
- Recorded the controller recovery. We later matched it to the database history.
- Removed four approved legacy datasets. Root filesystem usage fell from 76% to 4%. A backup of the removed datasets was not established.

## How to add an entry
Record the event date and time zone, the evidence, what changed, how it was checked, and what remains unknown. Update the relevant reference page in the same change. Keep raw logs, personal details and secrets outside the documentation.
