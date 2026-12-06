# Zifu’s Windows workstation
**DESKTOP-RBVO7LD** is the physical PC in George Mason University’s Research Hall, room 255B, that the team calls **Zifu’s remote desktop**. It hosts the live CIDT database and runs NVIDIA Omniverse. Team members use Chrome Remote Desktop to operate the PC remotely.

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

PoolMon was not found on PATH or under `C:\Program Files (x86)\Windows Kits`. The next diagnostic is to capture pool allocation tags and identify their owners, then compare repeated measurements. RAMMap confirms the category, not the responsible driver. Saving a RAMMap snapshot was requested; a saved file has not yet been verified. No PoolMon results, driver attribution, corrective service change, or verified resolution are available yet.

This incident is separate from the September database gap. Similar memory pressure is a reason to investigate, not proof of a shared cause. PostgreSQL health and continued ETL writes were not rechecked after this freeze.
