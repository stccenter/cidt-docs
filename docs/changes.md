# Change log
Dates refer to the deployment investigation. The pages describe a snapshot of the project and do not update automatically.

## December 6, 2026
- At 17:54 EST, verified live database connectivity from .22, six complete recent 176-target batches, and current collector heartbeats. Today’s scheduled backup passed checksum and full archive decode; no new restore or restart was performed.
- [Traced the large non-paged allocation](workstation.md) to 15.44 GiB tagged `Thre`. The Windows Update host held 4.62 million handles, about 94% of all process handles; retained thread handles are the leading hypothesis.
- Confirmed only Windows Update shared the affected PID. Its graceful stop stalled and targeted taskkill timed out; memory remained allocated. The proposed alternate termination has no reported result, and no restart or verified fix occurred.
- Identified a suspected stalled Chrome Remote Desktop MSI transaction. Obtained PoolMon by extracting offline WDK files without installing the kit or stopping the remote-access installer.
- Recorded approximately 4.40 GiB free on C:, distinct from the F: database volume. The later 17:54 EST check confirmed PostgreSQL connectivity and collection freshness.

## December 5, 2026
- Captured the Omniverse freeze investigation: committed memory fell after Kit closed, but RAMMap still reported 18.85 GiB of non-paged pool. The owner and cause remain unknown; PoolMon investigation is pending.
- Found no listener on bridge port 8811. Identified the observed local PostgreSQL client as psql, without establishing live scene synchronization.
- Synchronized the local documentation source and reader with the GitHub repository, including the research entries, poster, collection jobs, workstation details and proposed awareness study.
- Confirmed the [open Omniverse scene](scene.md) from the workstation screenshot. Live synchronization is still unverified.
- Documented [Zifu’s Windows workstation](workstation.md), the F: data volume and the distinction between physical RAM and committed memory. Task Manager confirmed that F: is USB-connected, C: and D: are SATA SSDs, and E: is a SATA HDD.
- Traced both [scheduled writers](pipeline.md) to root’s cron schedule on R002U10 (.22). Confirmed the Windows database destination and verified the UTC convention.
- Matched the September gap to a consecutive run of failed jobs. Added post-commit timestamps, two ETL freshness checks and a backup check.
- Restored the first manual database copy in isolation and compared all five table counts. Confirmed the 03:17 scheduled archive completed.
- Reviewed both Omniverse readers at 886baad. Verified 106 distinct live scene paths and confirmed the OpenStack controller has none.

## December 4, 2026
- Separated dashboard warnings from email, reduced repeats and excluded duplicate root readings. Eleven monitoring rules passed evaluation before the three job checks were added.
- Removed the stale VictoriaMetrics remote writer after repeated connection failures and an empty local data directory. No historical remote archive was verified.

## December 3, 2026
- Confirmed that **R002U10 (`10.192.20.22`)** hosts Prometheus. Increased local retention from 15 days to one year and verified that existing metrics were still queryable.
- Recorded the controller recovery. We later matched it to the database history.
- Removed four approved legacy datasets. Root filesystem usage fell from 76% to 4%. A backup of the removed datasets was not established.
