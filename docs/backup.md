# Backups and recovery
At 03:17 Eastern each day the monitoring server is scheduled to pull a full logical copy of the CIDT database from the workstation. Both hosts can fail separately. Keeping a second copy gives the project a recovery path if the workstation loses its data.

## What was tested
On December 5 the first manually initiated archive was about 565 MiB. We validated its checksum and archive contents and restored it into an isolated PostgreSQL 18 instance. Row counts matched all [five tables](database.md) at the source cutoff. We shut down and removed the test instance.

## What the archive covers
- Each file contains database history as it existed at the snapshot time, including historical gaps.
- Cleanup retains at least 14 completed copies and at least 14 days of archives.
- The archive omits cluster-wide roles. The rehearsal skipped ownership and permissions.
- This is a snapshot. The deployment has no verified point-in-time recovery path.

## Remaining checks
Confirm the first unattended run, rehearse application access with restored permissions and verify email receipt. Counts alone cannot detect every changed value. A future drill should compare selected records and run the same queries that drive the visualization.
