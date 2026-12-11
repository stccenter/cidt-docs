# Change log
Operational findings from the CIDT infrastructure. These dated observations are not a live system feed.

## December 10–11, 2026

Yahya reports restarting the workstation after clearing C: space. Windows Update and Update History confirm Windows 11 version 25H2 successfully installed on Dec 10. Later that day, PostgreSQL, both data feeds, the Omniverse bridge, one daemon refresh and the scene status panel were checked successfully. These are recovery checkpoints, not proof of uninterrupted service. See the [workstation timeline](workstation.md#december-10-windows-11-25h2-installed).

- **25H2 installation and CIDT recovery were confirmed.** Update History shows success dated 12/10/2026; the About Windows dialog confirms Windows 11 Education build 26200.10248. PostgreSQL had fresh rows, the bridge listened on `100.69.92.1:8811`, a one-time daemon run updated 106 nodes, and Omniverse showed RECENT DATA with 0 stale/unknown and 0 unmatched. This is one recovery checkpoint, not proof of uninterrupted service. See the [workstation timeline](workstation.md#december-10-windows-11-25h2-installed).
- **Ollama basic inference passed on the workstation.** Ollama 0.40.21 and Qwen 3.5 4B were installed on D:. The exact-prompt response succeeded; `ollama ps` reported 100% GPU placement at 4,096 context. Task Manager showed 6.8/8.0 GB dedicated GPU memory and over 40 GB available RAM in the supplied inference snapshots. This does not verify MCP tool calling or reproduce Victor's archived benchmark. See [research and benchmark status](research.md#ollama-local-inference-check-december-10).
- **Ollama-to-MCP read-only smoke check passed.** On Zifu's workstation, the script listed 23 tools, Ollama selected `get_fleet_health`, MCP executed it against live PostgreSQL and Ollama summarized the result. It made no scene changes or benchmark records. The generated summary described a top-ranked 5.1% network metric as elevated without citing a threshold; this interpretation is not confirmed. See [research and benchmark status](research.md#first-ollama-to-mcp-call-passed-december-10).
- **The T07 model comparison is complete.** Three Qwen 3.5 4B and three Llama 3.2 3B runs used the original prompt and read-only history tool. Qwen passed the narrow archived name/severity rule in all three runs but falsely called the June 5 `last_seen` sample recent; Llama passed that rule once, with two runs filtering history by `get_active_alerts` and one answer conflating distinct mountpoints. The prompt's ~15-minute metric-freshness instruction is the likely source of Qwen's false recency claim; `alert_history` itself returned June 5, and the latest `alert_snapshots` batch had no matching firing row. Runner `ok` means a response completed, not that the answer was correct. See the [six-run review](research.md#t07-three-run-model-comparison-december-10-11-2026).

## December 9, 2026

After a PowerShell cleanup of 285 files older than two days in the Omniverse profile's Temp folder (10.7 GB measured), `Get-PSDrive C` showed 26.23 GB free. Windows 11 setup then reported “Requirements Complete! Press Next”; after Next, it displayed “Almost ready” while checking prerequisites. The update is not yet confirmed installed. See the [workstation notes](workstation.md#dec-9-c-space-reclaimed-25h2-setup-preflight).

With Omniverse and the scene open, Task Manager showed 1,018 MB of non-paged pool; no bridge or status-daemon command had been run. New Windows Update evidence makes the Dec 8 restart likely part of a failed Windows 11 25H2 attempt: Setup requested 4.31 GB more space on C:, and Update History shows 25H2 failures on Dec 8 and Dec 9. Event 1074 still does not name the package, so this connection is strongly supported but not proven. See the [workstation notes](workstation.md#december-9-memory-and-update-check).

- **Memory remains far below the earlier spike.** At about 1:42 a.m. Eastern, Task Manager showed 27.9 / 63.9 GB in use (44%) and 1,018 MB non-paged pool with the scene open. This is one sample, not a trend or proof of the leak's cause.
- **25H2 likely explains the Dec 8 update restart.** Update History records 25H2 failures on Dec 8 and Dec 9, both with `0xc190020e`; Setup says C: needs 4.31 GB freed. Microsoft defines that code as an install disk-space block. This fits the 7:29 a.m. Windows Update restart, though event 1074 does not name the package. The Dec 2026 .NET Framework Security Update (KB5137282), which was pending restart in the earlier screenshot, is listed as successfully installed on Dec 9.
- **The scene was open without live telemetry.** Yahya had not started the bridge or status daemon, so this checkpoint does not show whether the scene was receiving database updates.
- **C: space was reclaimed for the feature update.** The user removed 285 Temp files older than two days (10.7 GB measured); free space then measured 26.23 GB. Setup passed its space check and entered “Almost ready,” but installation completion and post-update scene recovery remain unverified.
- **Research references are saved.** [Benchmark resources](research-resources.md) collects observability and SRE-agent benchmarks to revisit.

## December 8, 2026

Windows Update restarted Zifu's workstation at 7:29 a.m. Eastern. Omniverse and the open terminals were closed, but a later database audit found complete five-minute records for both feeds throughout Dec 8. Yahya logged in around 4:30 p.m.; live scene recovery after the restart remains unverified. The event does not identify which update triggered the restart. See the [workstation incident timeline](workstation.md).

- **Windows Update initiated a planned restart at 7:29 a.m.** Event 1074 names `MoUsoCoreWorker.exe`; Windows reported boot at 7:29:33. Yahya had closed the Remote Desktop tab earlier and later found the workstation at sign-in while already at Research Hall 255B for an unrelated reason. He logged in around 4:30 p.m. Closing the tab would normally disconnect the session; the event log identifies Windows Update as the restart initiator. It does not identify the update or explain its schedule.
- **Both database feeds have complete five-minute coverage for Dec 8.** A Dec 9 audit found all 288 expected metrics batches, each with 176 rows for 176 hosts, and all 288 alert-batch markers with no missing or duplicate intervals and matching snapshot counts (13,248 alert rows total). The timestamps are UTC and cover midnight-to-midnight Eastern on Dec 8. This confirms stored five-minute coverage, including across the restart window; collector logs and PostgreSQL startup logs were not checked, so the exact service recovery time is unknown. Raw ten-second Prometheus scrapes are not archived by this check.
- **The two restarts are distinct.** The Dec 7 event records `StartMenuExperienceHost.exe` restarting the PC on behalf of `DESKTOP-RBVO7LD\Omniverse` at 11:32:03 a.m., reason “Other (Unplanned).” That aligns with Yahya's in-person restart during the memory investigation. The Dec 8 event is the later Windows Update restart.

- **The live asset snapshot is preserved.** All 29 bundle checksums matched. STC now holds nine live USD layers and the supplied Kit app/extension source, excluding two generated cache files. The two referenced texture paths are missing; NVIDIA material dependencies and the resolved build environment remain to be completed.
- **Both scene checks passed on the workstation.** Expired input changed two lights, an MCP annotation appeared and reset, and the original scene snapshot restored with zero mismatches. Yahya confirmed the visual transition.

- **Collector source is preserved under STC.** Credential-free copies of both deployed scripts, original hashes and dependency versions are now in the private runtime repository. Live cron paths remain unchanged.

## December 7, 2026
The workstation restart cleared the severe non-paged-pool buildup. Database collection resumed, remote access worked, and the Omniverse bridge accepted status updates. The Windows Update host remains a suspected source; the cause is unconfirmed. See the [workstation incident timeline](workstation.md).

- **Empty alert polls now have a record.** The collector writes a batch timestamp and count atomically with its alert rows. Isolated PostgreSQL tests verified clearing, failure rollback and expiry. The updated workstation reader and local MCP smoke test subsequently passed. See [collection jobs](pipeline.md).
- **MCP works without a model host for tool testing.** The actual stdio server exposed 23 tools; three read-only tools succeeded against live PostgreSQL through .22. Model reasoning and spatial calls were not tested. See [MCP deployment](research.md).
- **Stale data gets an explicit state.** Runtime commit `897956b` adds violet indicators for observations older than 15 minutes and a 60-second watchdog for missing daemon updates. All 18 offline tests passed. On the workstation, the panel showed STALE at 89 seconds without updates and visible LEDs turned violet; after updates resumed it showed RECENT DATA with 0 stale/unknown and 0 unmatched. The later December 8 scene test used isolated expired input; no production writer was stopped. See [scene freshness](scene.md#stale-data-detection).

- **Memory pressure eased.** Non-paged pool fell from about 18.6 GB to 263 MB after reboot, reached 428 MB with Omniverse open, measured 867 MB at 17:54 EST, and fell to 698.73 MiB at 19:00 with Omniverse and the daemon running. See the [workstation incident timeline](workstation.md) for the full readings and comparison limits.
- **Collection remained complete.** Both feeds had fresh rows at 11:45 EST. The evening audit found all 77 five-minute metrics batches from 11:35 to 17:55, each containing 176 distinct targets. The latest backup passed checksum and full decode; it predates the restart.
- **The bridge accepted light updates.** At 18:30 EST, a daemon cycle reported 123 changed and 89 unchanged lights for 106 nodes. A second cycle found all 212 unchanged. The later single-node check matched database identity, reachability, firing alerts and LED mesh materials for 10.192.20.106. A newer alert batch confirmed continued collection. Physical identity remains untested; the later watchdog test verified missing-update detection and recovery. See [scene checks](scene.md).
- **Three critical storage alerts remain.** The evening audit found a read-only filesystem on 10.192.20.106 and critical disk space on 129.174.21.88 and 10.192.20.21. No remediation was attempted.

## December 6, 2026
We found where most of the unexplained memory was going. We could not release it. The database kept collecting observations while we investigated.

- **The live reader can reach the database.** A daemon dry run returned 106 mapped nodes: 67 reachable and 39 unreachable. It selected 16 warnings and one critical severity; the critical node was reachable. It made no scene changes. See the [startup and dry-run findings](scene.md).
- **Both tables had recent observations.** At 18:46:58 EST, the newest metrics and alert capture were about 1 minute 56 seconds old. That fits the five-minute collection schedule, but does not verify every row or field.
- **Opening the app does not start this data path.** The source and built setup code matched and contained no CIDT reader startup. Victor's instructions require the bridge inside Composer and the daemon in a separate terminal. Bridge updates were tested on December 7.
- **The standalone simulation is a replay.** The separate D: script starts from historical row ID 1 and colors disk usage above 80%. It also changes instancing and material bindings. We have not established that it ran during the freeze.
- **Windows Update is the strongest lead.** PoolMon showed 15.44 GiB allocated to thread objects. The process hosting Windows Update held 4.62 million handles, about 94% of the system total. The numbers point toward retained thread handles, but we have not inspected their types or proved the cause. See the [memory investigation](workstation.md).
- **Stopping the service did not fix it.** Windows Update stayed at the same stop checkpoint. A targeted kill timed out, and an alternate PowerShell attempt hung too. The memory stayed allocated. We paused further attempts while Yahya was off campus; he later restarted the workstation on December 7.
- **Remote access needs a recovery plan.** The newest supplied installer event was an October 23 start for Chrome Remote Desktop's update, with no later completion in the supplied output. The installer counters did not move during our check. We left it alone and extracted PoolMon from the downloaded WDK files instead.
- **Collection was still working.** At 17:54 EST, R002U10 (`10.192.20.22`) could query PostgreSQL on Zifu's desktop. The latest data was four minutes old. Each of the last six batches contained all 176 targets, including those whose scrapes failed.
- **Today's backup was readable.** The scheduled copy completed at 03:18 EST. Its checksum and full archive decode passed. This checks the file; we have not restored this particular copy into a database. See [backups](backup.md).
- **C: has little room left.** Windows reported about 4.40 GiB free on the system drive. The database volume F: had ample free space.

## December 5, 2026
We traced the collection pipeline, tested a database restore, and checked what the 3D scene was actually connected to. Later, Omniverse froze and exposed a second memory problem.

- **The collectors run on .22.** Both Python jobs start from root's cron schedule on R002U10 every five minutes and write to PostgreSQL on Zifu's Windows desktop. Opening Omniverse does not start collection. See [collection jobs](pipeline.md) for scripts, logs and checks.
- **A running schedule can still lose data.** The September database gap matched 5,349 consecutive failed collection runs. We added success timestamps after commit, two ETL freshness checks and a backup check. These detect failed jobs; they do not fill missing history.
- **The first restore worked.** We restored the manual backup into an isolated database and matched counts across all five tables. The first scheduled archive also completed. Restored application permissions and actual alert-email receipt still need testing.
- **The database lives on a USB SSD.** Zifu's desktop has 64 GB RAM. PostgreSQL stores its data in `F:\cidt` on the USB-connected Extreme SSD. C: and D: are SATA SSDs; E: is a SATA HDD. We have not established a drive failure.
- **A rendered scene is not proof of live data.** Omniverse opened `NamedScene_v4.usd`, but port 8811 had no bridge listener. The local database connection we identified belonged to psql. Live scene synchronization remained unverified.
- **Only 106 assets had scene paths.** The live inventory held 176 entries, of which 106 had distinct per-node paths. The OpenStack controller had no path. Even an existing path must be checked against the right object in the scene. See [asset mapping](scene.md).
- **Closing Omniverse relieved only part of the pressure.** System commitment fell from 83.1 GB to 42.7 GB after Kit closed. RAMMap still showed 18.85 GiB in the non-paged pool. We saved a Kit process dump before closing it; the pool investigation continued on December 6.

## December 4, 2026
We reduced alert noise and removed a remote-storage configuration that was no longer working.

- **Warnings no longer all become email.** We separated dashboard warnings from critical email, reduced repeats and excluded duplicate root filesystem readings. Eleven rules passed evaluation before the three job checks were added. Inbox delivery still needs a direct test. See [alerts](alerts.md).
- **VictoriaMetrics was not a verified archive.** The configured remote writer repeatedly failed to connect, and its local data directory was empty. We removed the stale configuration. We found no verified historical remote copy to rely on.

## December 3, 2026
We confirmed the monitoring host, extended retention and recovered disk space. Yahya also brought the OpenStack controller back online.

- **Prometheus runs on 10.192.20.22.** We verified R002U10 as the monitoring host and changed local retention from 15 days to one year. Existing history remained queryable. A longer retention setting does not recreate data already deleted.
- **The controller's recovery was measurable.** Yahya brought `129.174.21.66` back online. The recorded boot and first successful scrape were about 42 seconds apart; later database checks located the first stored recovery row. We have no timestamped proof of when the scene displayed it. See the [controller recovery timeline](changes.md#december-3-2026).
- **Removing old datasets freed most of the disk.** Four approved legacy datasets were deleted, reducing root filesystem usage from 76% to 4%. A backup of those deleted datasets was not established.
