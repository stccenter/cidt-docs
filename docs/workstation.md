# Zifu’s Windows workstation
**DESKTOP-RBVO7LD** is the physical PC in George Mason University’s Research Hall, room 255B, that the team calls **Zifu’s remote desktop**. It hosts the live CIDT database and runs NVIDIA Omniverse. Team members use Chrome Remote Desktop to operate the PC remotely.

## Quick guide: open Omniverse
On Zifu's Windows desktop, open **Command Prompt as administrator** and run:

```cmd
cd /d C:\Users\Omniverse\Documents\kit-app-template
_build\windows-x86_64\release\stc.datacenter.kit.bat
```

Once My Data Center loads, choose **File → Recent** and select the top entry if it is the intended scene. Recent-file order can change. For the scene used in this project, choose `D:\DCDT\CAD_files\NamedScene_v4.usd`; if it is not listed, use **File → Open** and browse to that path.

Opening the scene does not start the database reader or command bridge. Follow the separate [live startup sequence](scene.md) when testing synchronization. During the unresolved December 6 memory incident, keep Omniverse closed until the planned restart and memory check; this guide describes normal access.

## Quick guide: open cidt_db
On Zifu's Windows desktop, open **PowerShell** and run:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d cidt_db
```

Enter the PostgreSQL password when prompted. Passwords are not included in this documentation. Successful access on the audited installation looks like:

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

Remote desktop access, database connectivity and Omniverse rendering are separate checks. A PIN failure tells us nothing about the latest database commit. Closing a remote session does not stop the scheduled [collection jobs](pipeline.md) on R002U10. Shutting down this PC makes the database unavailable to those jobs.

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

The PowerShell disk identification query stalled, but subsequent Task Manager screenshots identified F: as Disk 3 connected over USB, C: and D: as separate SATA SSD disks, and E: as a SATA HDD. The earlier fixed-drive classification did not describe the connection bus. The exact SSD model and drive health remain unverified. There is no confirmed SSD failure.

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

PoolMon was not found on PATH or under `C:\Program Files (x86)\Windows Kits`. PoolMon was later extracted from the offline WDK packages on December 6; results follow below. RAMMap confirms the category, not the responsible driver. Saving a RAMMap snapshot was requested; a saved file has not yet been verified. At that stage there were no PoolMon results. Saving the snapshot and analyzing the Kit dump remain unverified.

This incident is separate from the September database gap. Similar memory pressure is a reason to investigate, not proof of a shared cause. PostgreSQL health and continued ETL writes were not rechecked after this freeze.

## December 6: thread objects and Windows Update
**Status: unresolved.** Yahya collected the following readings on the workstation. They identify a strong suspect, but no successful memory release or recovery has been demonstrated.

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
Further termination attempts were paused after the alternate PowerShell invocation hung. PostgreSQL, collector freshness and the latest backup were subsequently verified below. Before a controlled restart, establish a reliable remote-access or physical recovery route. Repeat pool and process counts after recovery. After recovery, compare a fresh baseline with later readings to determine whether handles accumulate again. Updating or repairing Windows Update remains future work; no permanent fix has been validated.

### December 6, 17:54 EST: database and backup recheck
A read-only SSH audit from R002U10 confirmed a live PostgreSQL connection to `cidt_db` at `129.174.112.149`, with client address `10.192.20.22`. The latest current and history timestamp was `2026-12-06 22:50:01.956235` UTC (17:50 EST), consistent with the five-minute schedule. All 176 current rows shared that timestamp: 113 endpoints reachable, 63 unreachable. The last six history batches, from 17:25 through 17:50 EST, each held 176 rows and 176 distinct IPs. The latest metrics and alert success markers were at about 17:50 EST; the alert log reported 46 records per recent run. Cron, Prometheus and Node Exporter were active.

The December 6 backup started at 03:17:01 EST and completed at 03:18:55. Its 595,428,808-byte archive passed SHA-256 verification and a complete `pg_restore --file=/dev/null` decode. This validates archive readability, not an actual database restore; the earlier December 5 manual archive remains the one tested by restoring into an isolated database. The December 6 snapshot precedes this check by about 14 hours 37 minutes. No extra backup, restart or service change was performed during this recheck. The Windows memory problem remains unresolved despite healthy collection at this observation time.
