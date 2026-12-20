# Backups

At 03:17 Eastern each day the primary server pulls a full logical copy of `cidt_db` from the [workstation](workstation.md). If the workstation loses its data, the copy stays on the monitoring server.

The backup catalog includes the [secondary collection](telemetry-preservation.md) history. We have yet to restore this dump or independently count its rows in PostgreSQL.

## Checking a dump

Use the private operator runbook for schedules, service paths and logs. Check that the dump completed, that its checksum accompanies it, and that its catalog includes the expected schema and data. Those checks do not themselves prove that a restore works.

## Test restore

On December 5 the first manually initiated archive was about 565 MiB. We validated its checksum and archive contents and restored it into an isolated PostgreSQL 18 instance. Row counts matched all [five tables](database.md) at the source cutoff. We shut down and removed the test instance.

## Coverage

- Each file contains database history as it existed at the snapshot time, including historical gaps.
- Cleanup retains at least 14 completed copies and at least 14 days of archives.
- The archive omits cluster-wide roles. The rehearsal skipped ownership and permissions.
- This is a snapshot. The deployment has no verified point-in-time recovery path.

## Recovery checks

The first unattended run started at 03:17 Eastern on December 5 and completed at 03:18:55. The archive was 592,036,264 bytes and has a checksum file. Only the earlier manual copy was restored. Next, rehearse application access with restored permissions and verify email receipt. Counts alone cannot detect every changed value. A future drill should compare selected records and run the same queries that drive the visualization.

## December 6 dump

At 17:54 EST, the latest archive was `cidt-20261206-031701.dump`, 595,428,808 bytes, completed at 03:18:55 EST. Its checksum and full archive decode passed. This archive has not been restored into a database. Live collection remained current on the workstation during this check; see the [workstation recheck](memory.md#17-54-est-database-check).
