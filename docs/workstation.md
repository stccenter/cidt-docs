# Zifu’s Windows workstation
**DESKTOP-RBVO7LD** is the physical PC in George Mason University’s Research Hall, room 255B, that the team calls **Zifu’s remote desktop**. It hosts the live CIDT database and runs NVIDIA Omniverse. Team members use Chrome Remote Desktop to operate the PC remotely.

## Local CIDT-Agent interface

See the [CIDT-Agent](cidt-agent.md) overview for the December 17 local conversational test. Use the internal operator runbook for startup.

## Quick guide: open Omniverse
On Zifu's Windows desktop, open **Command Prompt as administrator** and run:

```cmd
cd /d C:\Users\Omniverse\Documents\kit-app-template
_build\windows-x86_64\release\stc.datacenter.kit.bat
```

Once My Data Center loads, choose **File → Recent** and select the top entry if it is the intended scene. Recent-file order can change. For the scene used in this project, choose `D:\DCDT\CAD_files\NamedScene_v4.usd`; if it is not listed, use **File → Open** and browse to that path.

Start the bridge and daemon using the [live startup sequence](scene.md). Recovery checkpoints are recorded below.

## Quick guide: open cidt_db
On Zifu's Windows desktop, open **PowerShell** and run:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d cidt_db
```

Enter the PostgreSQL password when prompted. Successful access on the audited installation looks like:

```text
psql (18.4)
输入 "help" 来获取帮助信息.
cidt_db=#
```

The prompt language can differ. `cidt_db=#` means psql is connected and ready for SQL. End SQL statements with a semicolon; use `\q` to exit.

If PowerShell hangs, run the equivalent command from **CMD**:

```cmd
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d cidt_db
```

## Machine profile
| Item | December 5, 2026 inventory |
| --- | --- |
| Computer name | `DESKTOP-RBVO7LD` in Windows event logs |
| Physical memory | 64 GB RAM, confirmed in Task Manager; 2400 MT/s, four of four slots occupied |
| Windows build | `10.0.26100.4652` reported by CMD |
| Database endpoint | `129.174.112.149:5432` |
| Database | PostgreSQL 18.4, 64-bit Windows, database `cidt_db` |
| Database size | PostgreSQL reported 2,880 MB during the audit |
| Monitoring host | R002U10 (`10.192.20.22`), which initiates writes and backups |

Remote desktop access, database connectivity and Omniverse rendering are separate checks. Closing a remote session does not stop the scheduled [collection jobs](pipeline.md) on R002U10. Shutting down this PC makes the database unavailable to those jobs.

## Which drive holds what?
| Volume | Verified locations |
| --- | --- |
| `C:` | Disk 1, SATA SSD. PostgreSQL command-line client at `C:\Program Files\PostgreSQL\18\bin\psql.exe` |
| `D:` | Disk 2, SATA SSD. Project files under `D:\DCDT`, including `victor_code`, `omniverse_simulation.py`, CAD files and Blender materials |
| `E:` | Disk 0, SATA HDD; CIDT use not established |
| `F:` | Disk 3, USB-connected Extreme SSD. Live PostgreSQL data under `F:\cidt` and server logs in `F:\cidt\log` |

The PostgreSQL installation and its data live on different volumes. If the client opens but the database does not start, check whether Windows still sees `F:` and whether PostgreSQL can access its data directory. Preserve the existing directory during diagnosis.

## What we know about the SSD
Windows listed `F:` as **Extreme SSD** and classified it as a fixed drive. The volume had 2,000,346,415,104 bytes of capacity and 1,994,624,335,872 bytes free, about **99.7% free**. The roughly 5.72 GB in use included non-database files such as CAD models. This reading describes December 5. It cannot establish how much space was available in September.

Task Manager confirmed the drive types listed above. F: is USB-connected despite its fixed-drive classification. Its exact model and health remain unverified; no SSD failure has been confirmed.

## Why sharing this PC matters
During the [September gap](gap.md), Windows reported virtual memory exhaustion. At 00:29 EDT on September 14 it attributed about 100.4 GiB of committed virtual memory to `kit.exe`. That figure includes memory commitments that can be backed by the paging file. It does not mean the process occupied 100.4 GiB of physical RAM.

PostgreSQL rejected connections during recovery. The timing makes memory pressure worth investigating, but the evidence does not establish an Omniverse leak, an SSD disconnection or the initial cause of recovery. A workstation outage can affect both the visualization and the database even while Prometheus continues scraping on .22.

## Where to check first
1. **Database history looks stale.** Compare the [latest five batches](pipeline.md) with the collector logs on .22. Check Windows PostgreSQL logs for the same time window. The collector uses UTC and the September logs use EDT.
2. **The scene looks stale but rows are fresh.** Check the running [Omniverse reader and scene mapping](scene.md). The checkout on D: alone does not identify the active script.
3. **The live volume is missing.** The [nightly logical backups](backup.md) live on .22 under `/var/backups/cidt/`. WAL archiving was off. A logical backup can restore data only through its snapshot time.

To confirm the active server and storage paths after a migration, run these read-only checks in `psql` connected to `cidt_db`.

```sql
SELECT current_database(), inet_server_addr(), inet_server_port();
SHOW data_directory;
SHOW log_directory;
SHOW logging_collector;
SHOW archive_mode;
```

On December 5, the logging collector was on and the log directory was `log`, relative to `F:\cidt`. The directory contained 201 log files, including the September and October incident records.

## December 5: Omniverse freeze and memory investigation
Late on December 5, Yahya observed `kit.exe` become unresponsive. A process memory dump was successfully created at `C:\Users\OMNIVE~1\AppData\Local\Temp\kit.DMP` on the workstation before Kit was closed. The dump remains private and has not been analyzed.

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

## December 6: thread objects and Windows Update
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

### Attempts to release memory
`sc stop wuauserv` was accepted, but the service remained `STOP_PENDING` at checkpoint `0x2`, with wait hint `0x7530` (30 seconds), after repeated checks and more than two minutes. A targeted `taskkill /PID 10076 /F` timed out. A subsequent query still reported PID 10076 and the same pending state, while PoolMon showed no meaningful memory reduction.

A targeted `Stop-Process` invocation through 32-bit PowerShell was proposed after the timeout. Yahya reported that this invocation also hung and did not respond to Ctrl+C. A fresh CMD query still reported the same PID, pending state and checkpoint; no termination was confirmed. Windows Update was not deliberately disabled. Omniverse remains closed in the reported diagnostic sequence. No restart was performed: Yahya was off campus and could not verify physical access or remote reconnection after reboot. The last PoolMon sample still showed about 35.3 GiB of available physical memory.

### Installer and remote-access complications
The WDK 10.0.26100.6584 installation failed because another installation was active. The newest supplied MsiInstaller event was a transaction start on **October 23 at 20:54:44 UTC**, for `remoting-host.msi` inside a Google Updater temporary directory, client PID 3513076. The running installer command line was consistent with that package. No later completion event appeared in the supplied newest-event output. CPU time and write-operation counters remained unchanged over a two-minute observation. These observations suggest a stalled Chrome Remote Desktop update, but do not prove uninterrupted activity since October or establish why it stalled.

The Windows Installer service was running as PID 3507480 and reported not stoppable. It was not terminated. Because Chrome Remote Desktop is the access route to this machine, a recovery plan must account for loss of remote access before any reboot or installer intervention.

Chrome downloads repeatedly remained in the finalizing state; downloading with `curl.exe` completed. Standard PowerShell launches and some process/service commands also hung, while `sc`, `wevtutil`, `typeperf`, and Windows Script Host queries worked. Their common cause has not been established.

### How PoolMon was obtained
The WDK installer completed a download-only layout at `C:\Users\Omniverse\Downloads\WDK-offline`. Read-only MSI File-table queries revealed internal CAB filenames; the selected PoolMon file was extracted with `expand.exe`, without installing WDK or interrupting Windows Installer. The executable at `C:\Users\Omniverse\Downloads\PoolMon\poolmon.exe` was 67,928 bytes. Running it as administrator with `/b` displayed allocations sorted by bytes.

The process comparison used this read-only counter capture:

```cmd
typeperf "\Process(*)\Handle Count" "\Process(*)\Thread Count" "\Process(*)\ID Process" -sc 1 -f CSV -o "%USERPROFILE%\Downloads\cidt-process-counts.csv"
```

The latest directory listing reported **4,719,349,760 bytes free on C:**, about 4.40 GiB. This is separate from the mostly empty F: database volume. Avoid treating F: free space as evidence that the Windows system drive has ample room.

### Remaining checks
Yahya restarted the workstation on December 7. Compare later pool and handle counts with the recovery baseline below; no permanent fix has been validated.

### December 6, 17:54 EST: database and backup recheck
A read-only SSH audit from R002U10 confirmed a live PostgreSQL connection to `cidt_db` at `129.174.112.149`, with client address `10.192.20.22`. The latest current and history timestamp was `2026-12-06 22:50:01.956235` UTC (17:50 EST), consistent with the five-minute schedule. All 176 current rows shared that timestamp: 113 endpoints reachable, 63 unreachable. The last six history batches, from 17:25 through 17:50 EST, each held 176 rows and 176 distinct IPs. The latest metrics and alert success markers were at about 17:50 EST; the alert log reported 46 records per recent run. Cron, Prometheus and Node Exporter were active.

The December 6 backup started at 03:17:01 EST and completed at 03:18:55. Its 595,428,808-byte archive passed SHA-256 verification and a complete `pg_restore --file=/dev/null` decode. This validates archive readability, not an actual database restore; the earlier December 5 manual archive remains the one tested by restoring into an isolated database. The December 6 snapshot precedes this check by about 14 hours 37 minutes. No extra backup, restart or service change was performed during this recheck. The Windows memory problem remains unresolved despite healthy collection at this observation time.

## December 7: recovery after an in-person restart
Yahya physically restarted Zifu's Windows workstation in Research Hall 255B. He did not restart R002U10 (10.192.20.22) and had no access to that host during this visit. These findings come from his on-site checks. Local times are EST (UTC−05:00); PostgreSQL timestamps are UTC.

| Local time (EST) | UTC | Observation |
| --- | --- | --- |
| About 11:33 | About 16:33 | Estimated boot time inferred from the 13:10 photos showing about 1 hour 37 minutes of uptime. Not a logged reboot timestamp. |
| 11:40 | 16:40 | Before reopening Omniverse: non-paged pool 263 MB, available RAM 57.8 GB, committed memory 6.7 / 90.9 GB. Compare the pool with about 18.6 GB before reboot. |
| 11:45 | 16:45 | Successful PostgreSQL queries returned fresh metrics and alert row timestamps, listed below. These are stored timestamps, not exact query execution times. |
| 11:56 | 16:56 | With Omniverse open: non-paged pool 403 MB; available RAM 28.1 GB. |
| 11:57 | 16:57 | With Omniverse still open: non-paged pool 428 MB, available RAM 31.5 GB, physical memory use 51%, committed memory 44.0 / 90.9 GB. The increase from 403 to 428 MB does not establish recurrence. |
| 13:10 | 18:10 | Two photos about two seconds apart: 1% CPU, 6.4–6.5 / 63.9 GB RAM (about 10%), 217–218 processes, 2,980–2,996 threads, 95,154–95,696 system handles and uptime 1:37:14–1:37:16. The CPU graph shows activity falling before both photos. This is one follow-up checkpoint, not two independent tests. The CPU tab does not establish later non-paged pool or whether Omniverse remained open. |

### Both database feeds resumed
These queries ran successfully on the Windows workstation:

```sql
SELECT max("timestamp") FROM server_metrics_current;
SELECT max(captured_at) FROM alert_snapshots;
```

Metrics returned `2026-12-07 16:45:02.225315` UTC; alerts returned `2026-12-07 16:45:02.224981` UTC. The documented collectors run on .22 about every five minutes. These results verify post-reboot writes for both feeds, not complete row coverage, healthy Prometheus targets or every subsequent collection cycle. Collector logs and schedules were not inspected during this visit.

### What recovered, and what remains unknown
- **Memory pressure eased.** Non-paged pool fell sharply after reboot and remained below half a GB at 11:57 with Omniverse open. The 13:10 photos show low overall RAM and handle counts, but no later pool reading.
- **The counters have different scopes.** About 96,000 handles at 13:10 is a system-wide total. About 4.62 million before reboot belonged to one suspect process. Neither proves every handle was a thread handle; PoolMon allocations are a different measure.
- **Scene checks followed in the evening.** Remote access and bridge update responses were later confirmed. A single-node database/material check and watchdog expiry/recovery were subsequently verified; see [scene checks](scene.md).
- **The root cause remains open.** Rebooting relieved symptoms. It does not prove Windows Update, Omniverse, a driver or another component caused the buildup, or that it cannot recur. Compare later pool and handle readings with this baseline.
- **The controller outage is separate.** This Windows restart and these PostgreSQL checks provide no new evidence about the earlier 129.174.21.66 OpenStack controller outage.

Remaining checks include physical asset identity, database-age expiry on the workstation and continued memory comparisons.

### December 7, 17:54–17:58 EST: remote follow-up
Yahya supplied Task Manager screenshots from his Remote Desktop session at home, confirming that remote access worked after reboot. At 17:54 EST the Memory tab showed 867 MB non-paged pool, 55.0 GB available RAM and 10.1 / 90.9 GB committed. The pool was higher than the morning's 263–428 MB readings, but still far below the pre-reboot 18.6 GB. These sparse samples do not establish a recurring leak. Omniverse was not visible in the supplied process-list portion; that alone is not a complete process check.

A read-only SSH audit of R002U10 at about 17:55 EST verified:

- **All sampled collection intervals were present.** From 11:35 through 17:55 EST, all 77 five-minute buckets contained one metrics batch with 176 rows and 176 distinct IPs. This verifies row coverage, not the validity of every metric field.
- **Both feeds remained fresh.** Current metrics shared timestamp `2026-12-07 22:55:01.777390` UTC; the newest alert snapshot was `2026-12-07 22:55:01.744492` UTC. The database connection came from 10.192.20.22 to 129.174.112.149. Prometheus reported 113 of 176 scrape targets up, matching the current-table counts. Cron, Prometheus and Node Exporter were active.
- **The latest backup was readable.** The 598,820,562-byte December 7 archive completed at 03:18:56 EST, before the workstation restart. Its SHA-256 check and complete pg_restore decode passed. It was not restored into a database during this audit and is not a post-restart snapshot.
- **The bridge was unreachable from .22.** TCP checks to port 8811 on both 129.174.112.149 and 100.69.92.1 timed out. Windows SSH port 22 also timed out. These results cannot distinguish a missing listener from routing or firewall restrictions. The bridge later accepted local daemon updates; see [scene checks](scene.md).
- **Other servers still had critical storage alerts.** Prometheus reported FilesystemReadOnly on 10.192.20.106, and DiskSpaceCritical on 129.174.21.88 and 10.192.20.21. These are separate from workstation recovery; no remediation was attempted.

No service, database or monitoring configuration was changed during this audit.

### December 7, 19:00 EST: memory with live scene updates
With Omniverse and the status daemon running, Yahya captured these Windows performance counters at 19:00:13.771 EST:

```powershell
typeperf "\Memory\Pool Nonpaged Bytes" "\Memory\Available MBytes" "\Memory\Committed Bytes" -sc 1
```

| Counter | Raw value | Converted value |
| --- | ---: | ---: |
| Non-paged pool | 732,672,000 bytes | 698.73 MiB |
| Available memory | 32,344 MiB | 31.59 GiB |
| Committed memory | 49,856,491,520 bytes | 46.43 GiB |

Non-paged pool was lower than the 867 MB Task Manager reading at 17:54. The earlier roughly 18.6 GB buildup had not returned at this checkpoint. Higher commitment while Omniverse runs is a different measure from non-paged pool; this snapshot alone does not demonstrate an application leak.

### Assessment of the memory buildup
**The leading explanation is retained thread-object handles in the process hosting Windows Update.** Before reboot, PoolMon attributed about 15.44 GiB to thread objects, while the Windows Update host held about 4.62 million handles and only 18 running threads. The similar counts suggest that thread objects remained allocated after their execution ended. Closing Omniverse released substantial committed memory but left the large non-paged pool in place. Restarting Windows cleared the buildup, and it remained far below its previous level after Omniverse and live updates resumed.

This supports a suspected handle leak associated with the Windows Update host rather than attributing the kernel-pool buildup to Omniverse. It remains a hypothesis: individual handle types and ownership were not inspected, targeted termination never succeeded, and reboot reset many components at once. A driver or another component could still be involved. The evidence does not establish a specific Windows Update defect, a permanent fix, or the cause of the separate September incident. If the pool grows again, capture PoolMon tags and per-process handle counts together before restarting.


## December 8: Windows Update restart

Yahya had closed the Chrome Remote Desktop tab earlier, around midnight or 1 a.m., after work on the live asset snapshot. He later went to Research Hall 255B for an unrelated reason and found Zifu's workstation at the Windows sign-in screen. After signing in around 4:30 p.m., he found Omniverse and the open terminals closed. The tab closure was a disconnect; the Windows logs establish that the PC rebooted later that morning.

At **7:29:09 a.m. Eastern**, System event 1074 records `MoUsoCoreWorker.exe` (Windows Update) initiating a planned restart. Windows reported its last boot at **7:29:33 a.m. Eastern**. This is separate from the **December 7, 11:32:03 a.m.** event, which records `StartMenuExperienceHost.exe` initiating a restart on behalf of `DESKTOP-RBVO7LD\Omniverse`, reason “Other (Unplanned),” and aligns with Yahya's in-person restart during the memory investigation. The December 8 event does not name the specific update or explain why it was scheduled at 7:29 a.m.

### Dec 8 collection audit (checked Dec 9)
From the workstation's PostgreSQL 18 `psql` session, two read-only queries checked five-minute intervals across the full Eastern calendar day Dec 8 (UTC range `2026-12-08 05:00` through, but not including, `2026-12-09 05:00`). `date_bin` grouped the collector's UTC timestamps into expected five-minute buckets.

| Feed | Expected | Observed | Missing | Other check |
| --- | ---: | ---: | ---: | --- |
| Metrics history | 288 batches | 288 | 0 | Every batch had 176 rows and 176 distinct hosts; 0 incomplete batches. |
| Alert snapshots | 288 markers | 288 | 0 | 0 duplicate markers; every marker's record count matched stored snapshots; 13,248 alert rows across the day. |

This verifies a complete five-minute database record for each expected interval on Dec 8, including the restart period. It does **not** mean PostgreSQL accepted writes during the shutdown/boot seconds: a brief interruption could occur within an interval. The audit did not inspect PostgreSQL startup logs or collector execution logs, so it cannot give the exact time the database became available or establish whether a scheduled attempt briefly failed and retried. It also does not archive every ten-second Prometheus scrape or prove the validity of every metric value. The 4:30 p.m. login time is Yahya's recollection, not a Windows log timestamp.

Database collection and scene availability are separate. The Windows restart closed Omniverse and its bridge process; the Dec 8 database audit does not verify when the bridge was restarted or when the scene resumed updates. The restart event still does not identify the specific Windows update. The suspected retained-handle cause of the earlier memory buildup remains unconfirmed.

## December 9: memory and update check

At about **1:42 a.m. Eastern**, Yahya shared a Task Manager screenshot with Omniverse and `NamedScene_v4.usd` open. He had not started the bridge or run a status-daemon command. The Memory panel showed:

| Reading | Value |
| --- | ---: |
| In use (compressed) | 27.8 GB (5.6 GB) |
| Available | 36.0 GB |
| Committed | 49.0 / 90.9 GB |
| Cached | 35.8 GB |
| Paged pool | 2.3 GB |
| Non-paged pool | 1,018 MB |
| GPU | 90%, 64 °C |

This single checkpoint is far below the earlier ~18.6 GB non-paged-pool reading. It does not establish a trend or the cause of the prior buildup. Since the bridge and daemon were not started, the open scene is not evidence of current telemetry reaching the display.

![Task Manager memory with Omniverse and the scene open, before the bridge or daemon was started](assets/task-manager-omniverse-dec9.png)

Windows Update Settings, photographed at about **1:41 a.m.**, showed a restart pending for **2026-12 .NET Framework Security Update (KB5137282)** and an install error `0x8024a217` for **Windows 11, version 25H2**. Update History at that point showed a failed 25H2 installation on Dec 8 with error `0xc190020e`; it also listed the **2026-10 .NET Framework Security Update (KB5127690)** as successfully installed Dec 7.

![Windows Update status showing pending restart and the 25H2 install error](assets/windows-update-status-dec9.png)

![Windows Update History showing the failed 25H2 attempt and installed quality updates](assets/windows-update-history-dec9.png)

A later Update History screenshot shows **Windows 11, version 25H2 failed on both Dec 8 and Dec 9**, with error `0xc190020e` on each attempt. It also shows **KB5137282 successfully installed on Dec 9**, resolving the earlier pending-restart status. In the accompanying Windows 11 Setup screen, the 25H2 upgrade says it needs **4.31 GB freed on C:** before continuing. Microsoft maps `0xc190020e` to `MOSETUP_E_INSTALLDISKSPACE_BLOCK`: the system lacks the disk space required to install the upgrade ([Microsoft error-code reference](https://learn.microsoft.com/en-us/troubleshoot/windows-client/setup-upgrade-and-drivers/windows-10-upgrade-resolution-procedures)).

This is strong evidence that the Dec 8 restart was associated with the 25H2 feature-update attempt, which then failed for insufficient C: space. The timing and failure match, and Windows Update initiated the restart. However, event 1074 does not identify the specific package, and Update History provides only the calendar date, so the exact relationship is not proven. The earlier pending .NET restart was later completed; it should not be presented as the likely cause of the 25H2 failure.

![Update History showing Windows 11 25H2 failed on Dec 8 and Dec 9, and KB5137282 installed Dec 9](assets/windows-update-history-dec9-followup.png)

![Windows 11 Setup asking for 4.31 GB to be freed on C: before the feature update](assets/windows-25h2-space-requirement.png)

### Dec 9: C: space reclaimed; 25H2 setup preflight

The feature-update setup initially required 4.31 GB free on C:. After removing Recycle Bin contents and reviewing Disk Cleanup, the user inspected the Omniverse profile's temporary directory. A read-only scan found 285 files older than two days, totaling 10.7 GB. The user deleted those files with PowerShell; files Windows could not remove were skipped. `Get-PSDrive C` then reported **26.23 GB free**. This confirms reclaimed space, not that every deleted item was disposable application cache or that the update succeeded.

Setup then displayed **“Requirements Complete! Press Next”**. After Next was selected, it showed **“Almost ready”**, saying it needed to do a few more things and would provide instructions when finished. This is a setup preflight checkpoint only; the feature update had not yet been confirmed as installed or restarted into. Keep the PC powered and wait for the next setup prompt. No Omniverse/bridge/daemon recovery check has been reported after this update flow.

The measured preview and cleanup commands were:

```powershell
$cutoff = (Get-Date).AddDays(-2)
Get-ChildItem "$env:LOCALAPPDATA\Temp" -Force -File -Recurse -ErrorAction SilentlyContinue |
  Where-Object LastWriteTime -lt $cutoff |
  Measure-Object Length -Sum

Get-ChildItem "$env:LOCALAPPDATA\Temp" -Force -File -Recurse -ErrorAction SilentlyContinue |
  Where-Object LastWriteTime -lt $cutoff |
  Remove-Item -Force -ErrorAction SilentlyContinue

Get-PSDrive C
```

## December 10: Windows 11 25H2 installed

Yahya reports that he restarted the workstation after freeing space. Windows Update now says **“You're up to date”**; Update History lists **Windows 11, version 25H2 — Successfully installed on 12/10/2026**. The screenshot also shows the previously pending **KB5137282** successfully installed on Dec 9. This confirms the feature-update installation completed. The screenshots do not establish the precise restart time or Windows build number.

![Windows Update reports that the PC is up to date on Dec 10](assets/windows-update-up-to-date-dec10.png)

![Update History confirms Windows 11 version 25H2 installed on Dec 10](assets/windows-25h2-installed-dec10.png)

At the time the update installation was first confirmed, post-update CIDT services and scene status had not yet been checked. The later follow-up below verified a live checkpoint.

### Dec 10: live scene updates verified

After the update, PowerShell showed `postgresql-x64-18` running. The latest metrics and alert rows returned by PostgreSQL were `2026-12-10 19:50:02.008099` UTC and `2026-12-10 19:50:01.879068` UTC (about 2:50 p.m. EST). `Get-ComputerInfo` labeled the system “Windows 10 Education” with version `2009`, but the subsequent About Windows dialog confirmed **Windows 11 Education, version 25H2, OS build 26200.10248**. The GUI confirmation resolves the conflicting product/version label; build 26200.10248 is the observed build.

At about **3:42 p.m. local time**, the Omniverse Script Editor showed the bridge listening on `100.69.92.1:8811`. A one-time daemon run returned:

```text
[15:42:40] 106 nodes (0 stale/unknown) -> changed 123, cleared 0, unchanged 89
```

The scene's CIDT status panel showed **RECENT DATA**, **0 nodes stale/unknown**, **0 unmatched**, and a last update 14 seconds earlier. Together these checks verify that, at this checkpoint, PostgreSQL was running, the bridge accepted the daemon update, and the scene reader displayed fresh mapped state. This is a post-update recovery checkpoint, not proof of uninterrupted operation or a long-term trend.

![Omniverse bridge listening and the CIDT panel showing recent data after the Windows update](assets/post-update-scene-live-dec10.png)

![One-time daemon refresh after the Windows update](assets/post-update-daemon-run-dec10.png)
