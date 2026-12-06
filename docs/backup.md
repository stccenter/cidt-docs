# Backups and recovery
At 03:17 Eastern each day R002U10 (`10.192.20.22`) is scheduled to pull a full logical copy of `cidt_db` from [Zifu’s Windows workstation](workstation.md) at `129.174.112.149:5432`. Both hosts can fail separately. Keeping a second copy gives the project a recovery path if the workstation loses its data.

## Where to check on R002U10
The schedule is in `/etc/cron.d/cidt-backup`. It runs `/root/cidt-ops/backup.py` and appends output to `/root/cidt-ops/backup.log`. Look in `/var/backups/cidt/` for completed `.dump` files and their `.sha256` checksums. A `.partial` file is an unfinished attempt. Compare the latest completed file with `cidt_backup_success_seconds`. The first isolated restore is recorded in `/root/cidt-ops/verify.log`.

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
