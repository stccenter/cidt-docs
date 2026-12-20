# Workstation

PostgreSQL and Omniverse share a Windows workstation. The database software and data sit on different drives. Check the data volume first if the client opens but the service fails.

The December 5 inventory below predates the [Windows 11 25H2 update](windows.md). On December 10, About Windows showed Education build 26200.10248. See [handoff](handoff.md) for startup checks and [CIDT-Agent](cidt-agent.md) for the later local model tests.

## December 5 inventory

| Item | December 5, 2026 inventory |
| --- | --- |
| Physical memory | 64 GB RAM, confirmed in Task Manager; 2400 MT/s, four of four slots occupied |
| Windows build | `10.0.26100.4652` reported by CMD |
| Database | PostgreSQL 18.4, 64-bit Windows, database `cidt_db` |
| Database size | PostgreSQL reported 2,880 MB during the audit |
| Monitoring host | Primary server, which initiates writes and backups |

Remote desktop access, database connectivity and Omniverse rendering are separate checks. Closing a remote session does not stop the scheduled [collection jobs](pipeline.md) on the collector host. Shutting down this PC makes the database unavailable to those jobs.

## Drive layout

| Volume | Verified locations |
| --- | --- |
| `C:` | Disk 1, SATA SSD. PostgreSQL command-line client at `[operator path withheld]` |
| `D:` | Disk 2, SATA SSD. Project files under `[operator path withheld]`, including `victor_code`, `omniverse_simulation.py`, CAD files and Blender materials |
| `E:` | Disk 0, SATA HDD; CIDT use not established |
| `F:` | Disk 3, USB-connected Extreme SSD. Live PostgreSQL data under `[operator path withheld]` and server logs in `[operator path withheld]` |

The PostgreSQL installation and its data live on different volumes. If the client opens but the database does not start, check whether Windows still sees `F:` and whether PostgreSQL can access its data directory. Preserve the existing directory during diagnosis.

## Database SSD

Windows listed `F:` as **Extreme SSD** and classified it as a fixed drive. The volume had 2,000,346,415,104 bytes of capacity and 1,994,624,335,872 bytes free, about **99.7% free**. The roughly 5.72 GB in use included non-database files such as CAD models. This reading describes December 5. It cannot establish how much space was available in September.

Task Manager confirmed the drive types listed above. F: is USB-connected despite its fixed-drive classification. Its exact model and health remain unverified; no SSD failure has been confirmed.

## Shared resources

During the [September gap](gap.md), Windows reported virtual memory exhaustion. At 00:29 EDT on September 14 it attributed about 100.4 GiB of committed virtual memory to `kit.exe`. That figure includes memory commitments that can be backed by the paging file. It does not mean the process occupied 100.4 GiB of physical RAM.

PostgreSQL rejected connections during recovery. The timing makes memory pressure worth investigating, but the evidence does not establish an Omniverse leak, an SSD disconnection or the initial cause of recovery. A workstation outage can affect both the visualization and the database even while Prometheus continues scraping on .22.

## First checks

1. **Database history looks stale.** Compare the [latest five batches](pipeline.md) with the collector logs on .22. Check Windows PostgreSQL logs for the same time window. The collector uses UTC and the September logs use EDT.
2. **The scene looks stale but rows are fresh.** Check the running [Omniverse reader and scene mapping](scene.md). The checkout on D: alone does not identify the active script.
3. **The live volume is missing.** The [nightly logical backups](backup.md) live on .22 under `[operator path withheld]`. WAL archiving was off. A logical backup can restore data only through its snapshot time.

To confirm the active server and storage paths after a migration, run these read-only checks in `psql` connected to `cidt_db`.

```sql
SELECT current_database(), inet_server_addr(), inet_server_port();
SHOW data_directory;
SHOW log_directory;
SHOW logging_collector;
SHOW archive_mode;
```

On December 5, the logging collector was on and the log directory was `log`, relative to `[operator path withheld]`. The directory contained 201 log files, including the September and October incident records.

See the [memory investigation](memory.md) for the freeze and the [update history](windows.md) for the second restart.
