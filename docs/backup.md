# Backups and recovery

The restore records below are historical database checks. As of the latest December 17 check, coverage of the new secondary history in the post-activation dump remains **unverified**, not failed. The separate archive preservation work passed all 25 isolated archive restores.
At 03:17 Eastern each day the collector host (`[address withheld]`) is scheduled to pull a full logical copy of `cidt_db` from [Zifu’s Windows workstation](workstation.md) at `[address withheld]`. Both hosts can fail separately. Keeping a second copy gives the project a recovery path if the workstation loses its data.

## Backup verification

Use the private operator runbook for schedules, service paths and logs. Check that the dump completed, that its checksum accompanies it, and that its catalog includes the expected schema and data. Those checks do not themselves prove that a restore works.

## What was tested
On December 5 the first manually initiated archive was about 565 MiB. We validated its checksum and archive contents and restored it into an isolated PostgreSQL 18 instance. Row counts matched all [five tables](database.md) at the source cutoff. We shut down and removed the test instance.

## What the archive covers
- Each file contains database history as it existed at the snapshot time, including historical gaps.
- Cleanup retains at least 14 completed copies and at least 14 days of archives.
- The archive omits cluster-wide roles. The rehearsal skipped ownership and permissions.
- This is a snapshot. The deployment has no verified point-in-time recovery path.

## Remaining checks
The first unattended run started at 03:17 Eastern on December 5 and completed at 03:18:55. The archive was 592,036,264 bytes and has a checksum file. Only the earlier manual copy was restored. Next, rehearse application access with restored permissions and verify email receipt. Counts alone cannot detect every changed value. A future drill should compare selected records and run the same queries that drive the visualization.

## December 6 verification
At 17:54 EST, the latest archive was `cidt-20261206-031701.dump`, 595,428,808 bytes, completed at 03:18:55 EST. Its checksum and full archive decode passed. This archive has not been restored into a database. Live collection remained current on the workstation during this check; see the [workstation recheck](workstation.md).
