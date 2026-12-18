# Memory investigation

Closing Omniverse released some memory. A large allocation in the Windows kernel persisted until the December 7 restart. We traced most of it to thread objects, but could not establish the cause.

## Dec 5 · Kit freeze

Late on December 5, Yahya observed `kit.exe` become unresponsive. A process memory dump was successfully created at `[operator path withheld]` on the workstation before Kit was closed. The dump remains private and has not been analyzed.

| Observation | Before closing Kit | After closing Kit |
| --- | --- | --- |
| Physical memory in use | 46.8 GB | 28.1 GB |
| Committed / commit limit | 83.1 / 84.8 GB | 42.7 / 76.8 GB |
| Non-paged pool | 19.0 GB | 18.5 GB |

These are Task Manager readings from successive screenshots, not a controlled experiment. About 40.4 GB of committed memory was released across Kit's exit. That associates the reduction with the exit and resources released around it, but does not establish a memory leak or attribute every byte to Kit. Kit's roughly 3.7 GB displayed working set was not its total commitment.

At 23:18 EST, with Omniverse still closed, Task Manager showed 43.0 / 76.8 GB committed and an 18.6 GB non-paged pool. RAMMap subsequently reported **19,768,148 KiB (18.85 GiB)** of active non-paged pool, compared with 4,299,012 KiB (4.10 GiB) of total process-private physical memory. These categories are not equivalent to process commit sizes. The large mapped-file standby allocation is reclaimable cache.

Task Manager identified `svchost.exe` PID 8956 as **StorSvc (Storage Service)**. Its displayed commitment was about 1.22 GiB in the sorted process view. Both a PowerShell disk query and `tasklist /svc` stalled, but this does not establish StorSvc as the owner of the large pool allocation or the cause of the freeze.

PoolMon was extracted from offline WDK packages on December 6; results follow below. A saved RAMMap snapshot and analysis of the Kit dump remain outstanding.

This incident is separate from the September database gap. Similar memory pressure is a reason to investigate, not proof of a shared cause. Database writes were rechecked on December 6.

## Dec 6 · Thread objects

**Status at December 6: unresolved.** These readings identify a suspect, not a proven cause. The December 7 restart relieved the memory pressure; see below.

| Evidence | Observed result |
| --- | --- |
| PoolMon `Thre` non-paged allocation | 16,582,103,168 bytes (15.44 GiB), with 4,626,788 outstanding allocations |
| Process performance counters | `svchost.exe` PID 10076 held 4,620,021 handles and 18 running threads |
| Total process handles | 4,935,219; PID 10076 accounted for about 93.6% |
| Service identity | `sc queryex wuauserv` identified Windows Update at PID 10076 |
| Shared-service check | Of 289 service entries, only Windows Update used PID 10076 |
| Later PoolMon reading | `Thre` remained at 16,582,964,352 bytes, with 4,627,028 outstanding allocations |

The `Thre` tag represents thread objects. Outstanding allocations are not a count of running threads. The close correspondence between outstanding thread-object allocations and the process's handle count makes retained thread handles in the Windows Update host the strongest lead. The types of its individual handles have not been inspected, and the causal link has not been confirmed by releasing the memory. This finding does not establish the cause of the Omniverse freeze, the September gap, or the stalled installers.

### Service stops

`sc stop wuauserv` was accepted, but the service remained `STOP_PENDING` at checkpoint `0x2`, with wait hint `0x7530` (30 seconds), after repeated checks and more than two minutes. A targeted `taskkill /PID 10076 /F` timed out. A subsequent query still reported PID 10076 and the same pending state, while PoolMon showed no meaningful memory reduction.

A targeted `Stop-Process` invocation through 32-bit PowerShell was proposed after the timeout. Yahya reported that this invocation also hung and did not respond to Ctrl+C. A fresh CMD query still reported the same PID, pending state and checkpoint; no termination was confirmed. Windows Update was not deliberately disabled. Omniverse stayed closed during these checks. No restart was performed: Yahya was off campus and could not verify physical access or remote reconnection after reboot. The last PoolMon sample still showed about 35.3 GiB of available physical memory.

### Remote access

The WDK 10.0.26100.6584 installation failed because another installation was active. The newest supplied MsiInstaller event was a transaction start on **October 23 at 20:54:44 UTC**, for `remoting-host.msi` inside a Google Updater temporary directory, client PID 3513076. The running installer command line was consistent with that package. No later completion event appeared in the supplied newest-event output. CPU time and write-operation counters remained unchanged over a two-minute observation. These observations suggest a stalled Chrome Remote Desktop update, but do not prove uninterrupted activity since October or establish why it stalled.

The Windows Installer service was running as PID 3507480 and reported not stoppable. It was not terminated. Because Chrome Remote Desktop is the access route to this machine, a recovery plan must account for loss of remote access before any reboot or installer intervention.

Chrome downloads repeatedly remained in the finalizing state; downloading with `curl.exe` completed. Standard PowerShell launches and some process/service commands also hung, while `sc`, `wevtutil`, `typeperf`, and Windows Script Host queries worked. Their common cause has not been established.

### PoolMon setup

The WDK installer completed a download-only layout at `[operator path withheld]`. Read-only MSI File-table queries revealed internal CAB filenames; the selected PoolMon file was extracted with `expand.exe`, without installing WDK or interrupting Windows Installer. The executable at `[operator path withheld]` was 67,928 bytes. Running it as administrator with `/b` displayed allocations sorted by bytes.

The latest directory listing reported **4,719,349,760 bytes free on C:**, about 4.40 GiB. This is separate from the mostly empty F: database volume. Avoid treating F: free space as evidence that the Windows system drive has ample room.

### Open checks at the time

Yahya restarted the workstation on December 7. Compare later pool and handle counts with the recovery baseline below; no permanent fix has been validated.

### 17:54 EST · Database check

A read-only SSH audit from the collector host confirmed a live PostgreSQL connection to `cidt_db` at `[address withheld]`, with client address `[address withheld]`. The latest current and history timestamp was `2026-12-06 22:50:01.956235` UTC (17:50 EST), consistent with the five-minute schedule. All 176 current rows shared that timestamp: 113 endpoints reachable, 63 unreachable. The last six history batches, from 17:25 through 17:50 EST, each held 176 rows and 176 distinct IPs. The latest metrics and alert success markers were at about 17:50 EST; the alert log reported 46 records per recent run. Cron, Prometheus and Node Exporter were active.

The December 6 backup started at 03:17:01 EST and completed at 03:18:55. Its 595,428,808-byte archive passed SHA-256 verification and a complete `pg_restore --file=/dev/null` decode. This validates archive readability, not an actual database restore; the earlier December 5 manual archive remains the one tested by restoring into an isolated database. The December 6 snapshot precedes this check by about 14 hours 37 minutes. No extra backup, restart or service change was performed during this recheck. The Windows memory problem remains unresolved despite healthy collection at this observation time.

## Dec 7 · Restart

Yahya physically restarted Zifu's Windows workstation in the workstation site. He did not restart the collector host ([address withheld]) and had no access to that host during this visit. These findings come from his on-site checks. Local times are EST (UTC−05:00); PostgreSQL timestamps are UTC.

| Local time (EST) | UTC | Observation |
| --- | --- | --- |
| About 11:33 | About 16:33 | Estimated boot time inferred from the 13:10 photos showing about 1 hour 37 minutes of uptime. Not a logged reboot timestamp. |
| 11:40 | 16:40 | Before reopening Omniverse: non-paged pool 263 MB, available RAM 57.8 GB, committed memory 6.7 / 90.9 GB. Compare the pool with about 18.6 GB before reboot. |
| 11:45 | 16:45 | Successful PostgreSQL queries returned fresh metrics and alert row timestamps, listed below. These are stored timestamps, not exact query execution times. |
| 11:56 | 16:56 | With Omniverse open: non-paged pool 403 MB; available RAM 28.1 GB. |
| 11:57 | 16:57 | With Omniverse still open: non-paged pool 428 MB, available RAM 31.5 GB, physical memory use 51%, committed memory 44.0 / 90.9 GB. The increase from 403 to 428 MB does not establish recurrence. |
| 13:10 | 18:10 | Two photos about two seconds apart: 1% CPU, 6.4–6.5 / 63.9 GB RAM (about 10%), 217–218 processes, 2,980–2,996 threads, 95,154–95,696 system handles and uptime 1:37:14–1:37:16. The CPU graph shows activity falling before both photos. This is one follow-up checkpoint, not two independent tests. The CPU tab does not establish later non-paged pool or whether Omniverse remained open. |

### Database feeds

These queries ran successfully on the Windows workstation:

```sql
SELECT max("timestamp") FROM server_metrics_current;
SELECT max(captured_at) FROM alert_snapshots;
```

Metrics returned `2026-12-07 16:45:02.225315` UTC; alerts returned `2026-12-07 16:45:02.224981` UTC. The documented collectors run on .22 about every five minutes. These results verify post-reboot writes for both feeds, not complete row coverage, healthy Prometheus targets or every subsequent collection cycle. Collector logs and schedules were not inspected during this visit.

### Recovery limits

- **Memory pressure eased.** Non-paged pool fell sharply after reboot and remained below half a GB at 11:57 with Omniverse open. The 13:10 photos show low overall RAM and handle counts, but no later pool reading.
- **The counters have different scopes.** About 96,000 handles at 13:10 is a system-wide total. About 4.62 million before reboot belonged to one suspect process. Neither proves every handle was a thread handle; PoolMon allocations are a different measure.
- **Scene checks followed in the evening.** Remote access and bridge update responses were later confirmed. A single-node database/material check and watchdog expiry/recovery were subsequently verified; see [scene checks](scene-tests.md).
- **The root cause remains open.** Rebooting relieved symptoms. It does not prove Windows Update, Omniverse, a driver or another component caused the buildup, or that it cannot recur. Compare later pool and handle readings with this baseline.
- **The controller outage is separate.** This Windows restart and these PostgreSQL checks provide no new evidence about the earlier [address withheld] OpenStack controller outage.

We continued tracking memory after the restart. The [scene tests](scene-tests.md) cover expiry separately.

### 17:54–17:58 EST · Follow-up

Yahya supplied Task Manager screenshots from his Remote Desktop session at home, confirming that remote access worked after reboot. At 17:54 EST the Memory tab showed 867 MB non-paged pool, 55.0 GB available RAM and 10.1 / 90.9 GB committed. The pool was higher than the morning's 263–428 MB readings, but still far below the pre-reboot 18.6 GB. These sparse samples do not establish a recurring leak. Omniverse was not visible in the supplied process-list portion; that alone is not a complete process check.

A read-only SSH audit of the collector host at about 17:55 EST verified:

- **All sampled collection intervals were present.** From 11:35 through 17:55 EST, all 77 five-minute buckets contained one metrics batch with 176 rows and 176 distinct IPs. This verifies row coverage, not the validity of every metric field.
- **Both feeds remained fresh.** Metrics and alert observations advanced during the December 7 follow-up, and primary scrape counts matched the database.
- **The latest backup was readable.** The 598,820,562-byte December 7 archive completed at 03:18:56 EST, before the workstation restart. Its SHA-256 check and complete pg_restore decode passed. It was not restored into a database during this audit and is not a post-restart snapshot.
- **The bridge was unreachable from .22.** TCP checks to port 8811 on both [address withheld] and [address withheld] timed out. Windows SSH port 22 also timed out. These results cannot distinguish a missing listener from routing or firewall restrictions. The bridge later accepted local daemon updates; see [scene checks](scene-tests.md).
- **Other servers still had critical storage alerts.** The audit found read-only filesystem and disk-space alerts unrelated to workstation recovery. No remediation was attempted.

No service, database or monitoring configuration was changed during this audit.

### 19:00 EST · Live scene

With Omniverse and the status daemon running, Yahya captured these Windows performance counters at 19:00:13.771 EST:

| Counter | Raw value | Converted value |
| --- | ---: | ---: |
| Non-paged pool | 732,672,000 bytes | 698.73 MiB |
| Available memory | 32,344 MiB | 31.59 GiB |
| Committed memory | 49,856,491,520 bytes | 46.43 GiB |

Non-paged pool was lower than the 867 MB Task Manager reading at 17:54. The earlier roughly 18.6 GB buildup had not returned at this checkpoint. Higher commitment while Omniverse runs is a different measure from non-paged pool; this snapshot alone does not demonstrate an application leak.

### Likely cause

**The leading explanation is retained thread-object handles in the process hosting Windows Update.** Before reboot, PoolMon attributed about 15.44 GiB to thread objects, while the Windows Update host held about 4.62 million handles and only 18 running threads. The similar counts suggest that thread objects remained allocated after their execution ended. Closing Omniverse released substantial committed memory but left the large non-paged pool in place. Restarting Windows cleared the buildup, and it remained far below its previous level after Omniverse and live updates resumed.

This supports a suspected handle leak associated with the Windows Update host rather than attributing the kernel-pool buildup to Omniverse. It remains a hypothesis: individual handle types and ownership were not inspected, targeted termination never succeeded, and reboot reset many components at once. A driver or another component could still be involved. The evidence does not establish a specific Windows Update defect, a permanent fix, or the cause of the separate September incident. If the pool grows again, capture PoolMon tags and per-process handle counts together before restarting.

The [Windows Update restart](windows.md) occurred the following morning.
