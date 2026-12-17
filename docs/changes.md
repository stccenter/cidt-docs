# Change log
Operational findings from the CIDT infrastructure. These dated observations are not a live system feed.

## December 17, 2026

**CIDT-Agent.** A local Qwen3.5-4B conversation called the fleet-health tool through the local CIDT-Agent prototype. It still reads primary telemetry only. The [CIDT-Agent notes](cidt-agent.md) document architecture, observed reasoning mistakes and outstanding checks.

**CIDT-Agent reference harness.** After offline testing, the project team verified v0.2 on the workstation across six exploratory investigations. The reference implementation is frozen; answer correctness was not independently graded. See the [workstation verification notes](cidt-agent.md#v0-2-workstation-verification).

**CIDT-Bench v0.1.** Validated 20 development cases on frozen two-source replay with a deterministic reader. No model accuracy result is reported. See the [offline development set](incident-diagnosis-benchmark.md#cidt-bench-v0-1-offline-development-set).

**Secondary telemetry canary.** The one-endpoint pilot is live. A one-time expanded write and a separate read-only view preserved 176 primary entries and represented 80 approved secondary IP candidates, without duplicate IPs. The expanded writer initially failed a database access check. After that was resolved, the independent five-minute job was enabled. Its first automatic history batch committed at 08:13 UTC on December 17 with 80 distinct secondary observations. The pilot was not duplicated in current state, and all 176 primary entries and existing jobs were unchanged. The 24-hour observation and the post-activation backup check are pending. See [secondary history and continuous collection](telemetry-preservation.md#secondary-history-and-continuous-collection).

## December 15, 2026

**Incident diagnosis replay.** A separate SQL verifier recomputed the truth for 12 synthetic incident cases. Five models made 60 attempts; 58 were valid. Four models called a failed target scrape working in a case with a green dashboard and a healthy peer. A follow-up that removed peer observations left only five valid matched pairs after rate limits; none changed outcome. That is not enough to establish a benefit from target-only evidence. See the [incident diagnosis benchmark](incident-diagnosis-benchmark.md).

**Secondary collector preservation.** Two historical block cohorts passed file checksum verification, and all 12 database dumps were independently backed up and verified. At the evening checkpoint, 18 of 25 older archive blocks had passed isolated restore checks; the larger copies and the remaining restore checks were still running. No production merge was made. See [secondary telemetry preservation](telemetry-preservation.md).

## December 14, 2026

- **One logical CPU averaged 100% busy while the [host average](pipeline.md#follow-a-metrics-batch) was 4.69%.** We found this reading in the December 1 batch at 06:05 UTC.
- **Prometheus still had fresh samples during [two gaps in collection](pipeline.md#gaps-in-metric-collection).** Both PostgreSQL feeds missed the same five-minute intervals on November 20 and December 10.

We compared the stored batches with Prometheus from November 18 through December 14. Individual CPU readings showed activity hidden by the host average, and scrape times helped distinguish missing batches from failed scrapes.

## December 12, 2026

- **Both feeds were current at 01:11 Eastern.** The latest metrics and alert snapshots were from 01:10. We compared the [history tables](database.md#original-five-tables) with the December 5 restore.
- **The [Prometheus replay](pipeline.md#follow-a-metrics-batch) matched all 1,232 reachability values.** We compared one batch a day for seven days.
- **The same 15 addresses missed both August checks.** Six others missed the second. The [August 22 CPU average](telemetry.md#when-did-reachability-change) fell from 13.83% to 0.57% when we counted only responding targets.
- **A [ten-minute gap](database.md#reading-a-transition) split the controller history.** The November 20 gap affected the whole fleet.
- **The [host disk total](alerts.md#notification-policy) hid nearly full root filesystems.** On December 12 eleven hosts were below 90% overall while their root filesystems were at or above 90%.
- **Two rules accounted for most firing alerts.** Grouping repeated observations gave [360 possible episodes](alerts.md#how-often-did-the-alerts-recur).
- **Four intervals between metrics batches exceeded 15 minutes.** The [longest gap](pipeline.md#gaps-in-metric-collection) matches the September investigation.

The stored measurements agreed closely with Prometheus in the seven batches we checked. To interpret them, check which targets responded and which filesystem the operator needs to inspect.

## December 10, 2026

After the Windows 11 25H2 installation, PostgreSQL, both data feeds, the Omniverse bridge and live scene status were checked successfully. Ollama inference and a read-only Ollama-to-MCP call also worked. Qwen passed isolated T03 and T06 checks with noted overstatements; the six-run T07 comparison found a recurring false-recency claim from Qwen and unreliable history-tool arguments from Llama. These are recovery and test checkpoints, not proof of uninterrupted service or reproduction of the full archived benchmark. See the [workstation timeline](workstation.md#december-10-windows-11-25h2-installed) and [benchmark review](research.md#model-hosting-and-what-we-can-test-independently).

- **25H2 installation and CIDT recovery were confirmed.** Update History shows success dated 12/10/2026; the About Windows dialog confirms Windows 11 Education build 26200.10248. PostgreSQL had fresh rows, the bridge listened on `100.69.92.1:8811`, a one-time daemon run updated 106 nodes, and Omniverse showed RECENT DATA with 0 stale/unknown and 0 unmatched. This is one recovery checkpoint, not proof of uninterrupted service. See the [workstation timeline](workstation.md#december-10-windows-11-25h2-installed).
- **Ollama basic inference passed on the workstation.** Ollama 0.40.21 and Qwen 3.5 4B were installed on D:. The exact-prompt response succeeded; `ollama ps` reported 100% GPU placement at 4,096 context. Task Manager showed 6.8/8.0 GB dedicated GPU memory and over 40 GB available RAM in the supplied inference snapshots. This does not verify MCP tool calling or reproduce Victor's archived benchmark. See [research and benchmark status](research.md#ollama-local-inference-check-december-10).
- **Ollama-to-MCP read-only smoke check passed.** On Zifu's workstation, the script listed 23 tools, Ollama selected `get_fleet_health`, MCP executed it against live PostgreSQL and Ollama summarized the result. It made no scene changes or benchmark records. The generated summary described a top-ranked 5.1% network metric as elevated without citing a threshold; this interpretation is not confirmed. See [research and benchmark status](research.md#first-ollama-to-mcp-call-passed-december-10).
- **The T07 model comparison is complete.** Three Qwen 3.5 4B and three Llama 3.2 3B runs used the original prompt and read-only history tool. Qwen passed the narrow archived name/severity rule in all three runs but falsely called the June 5 `last_seen` sample recent; Llama passed that rule once, with two runs filtering history by `get_active_alerts` and one answer conflating distinct mountpoints. The prompt's ~15-minute metric-freshness instruction is the likely source of Qwen's false recency claim; `alert_history` itself returned June 5, and the latest `alert_snapshots` batch had no matching firing row. Runner `ok` means a response completed, not that the answer was correct. See the [benchmark review](research.md#model-hosting-and-what-we-can-test-independently).

## December 9, 2026

The memory and Windows Update state were checked with Omniverse open but no live bridge or daemon. Windows 11 25H2 had failed twice for insufficient C: space; cleanup freed 10.7 GB and setup passed its space check, but installation was still pending. The day’s notes also record the low non-paged-pool reading and saved benchmark references. See the [workstation notes](workstation.md#dec-9-c-space-reclaimed-25h2-setup-preflight).

With Omniverse and the scene open, Task Manager showed 1,018 MB of non-paged pool; no bridge or status-daemon command had been run. New Windows Update evidence makes the Dec 8 restart likely part of a failed Windows 11 25H2 attempt: Setup requested 4.31 GB more space on C:, and Update History shows 25H2 failures on Dec 8 and Dec 9. Event 1074 still does not name the package, so this connection is strongly supported but not proven. See the [workstation notes](workstation.md#december-9-memory-and-update-check).

- **Memory remains far below the earlier spike.** At about 1:42 a.m. Eastern, Task Manager showed 27.9 / 63.9 GB in use (44%) and 1,018 MB non-paged pool with the scene open. This is one sample, not a trend or proof of the leak's cause.
- **25H2 likely explains the Dec 8 update restart.** Update History records 25H2 failures on Dec 8 and Dec 9, both with `0xc190020e`; Setup says C: needs 4.31 GB freed. Microsoft defines that code as an install disk-space block. This fits the 7:29 a.m. Windows Update restart, though event 1074 does not name the package. The Dec 2026 .NET Framework Security Update (KB5137282), which was pending restart in the earlier screenshot, is listed as successfully installed on Dec 9.
- **The scene was open without live telemetry.** Yahya had not started the bridge or status daemon, so this checkpoint does not show whether the scene was receiving database updates.
- **C: space was reclaimed for the feature update.** The user removed 285 Temp files older than two days (10.7 GB measured); free space then measured 26.23 GB. Setup passed its space check and entered “Almost ready,” but installation completion and post-update scene recovery remain unverified.
- **Research references are saved.** [Benchmark resources](research-resources.md) collects observability and SRE-agent benchmarks to revisit.

## December 8, 2026

Windows Update restarted Zifu’s workstation and closed Omniverse, while an audit later found complete five-minute database records for both feeds across the day. The live scene’s recovery after reboot remained unverified. Separate work preserved the live asset and collector sources and passed the isolated scene acceptance checks. The event does not identify the exact update. See the [workstation incident timeline](workstation.md).

- **Windows Update initiated a planned restart at 7:29 a.m.** Event 1074 names `MoUsoCoreWorker.exe`; Windows reported boot at 7:29:33. Yahya had closed the Remote Desktop tab earlier and later found the workstation at sign-in while already at Research Hall 255B for an unrelated reason. He logged in around 4:30 p.m. Closing the tab would normally disconnect the session; the event log identifies Windows Update as the restart initiator. It does not identify the update or explain its schedule.
- **Both database feeds have complete five-minute coverage for Dec 8.** A Dec 9 audit found all 288 expected metrics batches, each with 176 rows for 176 hosts, and all 288 alert-batch markers with no missing or duplicate intervals and matching snapshot counts (13,248 alert rows total). The timestamps are UTC and cover midnight-to-midnight Eastern on Dec 8. This confirms stored five-minute coverage, including across the restart window; collector logs and PostgreSQL startup logs were not checked, so the exact service recovery time is unknown. Raw ten-second Prometheus scrapes are not archived by this check.
- **The two restarts are distinct.** The Dec 7 event records `StartMenuExperienceHost.exe` restarting the PC on behalf of `DESKTOP-RBVO7LD\Omniverse` at 11:32:03 a.m., reason “Other (Unplanned).” That aligns with Yahya's in-person restart during the memory investigation. The Dec 8 event is the later Windows Update restart.

- **The live asset snapshot is preserved.** All 29 bundle checksums matched. STC now holds nine live USD layers and the supplied Kit app/extension source, excluding two generated cache files. The two referenced texture paths are missing; NVIDIA material dependencies and the resolved build environment remain to be completed.
- **Both scene checks passed on the workstation.** Expired input changed two lights, an MCP annotation appeared and reset, and the original scene snapshot restored with zero mismatches. Yahya confirmed the visual transition.

- **Collector source is preserved under STC.** Credential-free copies of both deployed scripts, original hashes and dependency versions are now in the private runtime repository. Live cron paths remain unchanged.

## December 7, 2026
The restart relieved the non-paged-pool buildup; database feeds, remote access, bridge updates and scene freshness recovery were checked. Collection coverage and a backup were verified, the read-only MCP smoke test passed, and the alert collector’s empty-poll handling was tested. Three critical storage alerts remained. Windows Update is still only a suspected source of the earlier memory buildup. See the [workstation incident timeline](workstation.md).

- **Empty alert polls now have a record.** The collector writes a batch timestamp and count atomically with its alert rows. Isolated PostgreSQL tests verified clearing, failure rollback and expiry. The updated workstation reader and local MCP smoke test subsequently passed. See [collection jobs](pipeline.md).
- **MCP works without a model host for tool testing.** The actual stdio server exposed 23 tools; three read-only tools succeeded against live PostgreSQL through .22. Model reasoning and spatial calls were not tested. See [MCP deployment](research.md).
- **Stale data gets an explicit state.** Runtime commit `897956b` adds violet indicators for observations older than 15 minutes and a 60-second watchdog for missing daemon updates. All 18 offline tests passed. On the workstation, the panel showed STALE at 89 seconds without updates and visible LEDs turned violet; after updates resumed it showed RECENT DATA with 0 stale/unknown and 0 unmatched. The later December 8 scene test used isolated expired input; no production writer was stopped. See [scene freshness](scene.md#stale-data-detection).

- **Memory pressure eased.** Non-paged pool fell from about 18.6 GB to 263 MB after reboot, reached 428 MB with Omniverse open, measured 867 MB at 17:54 EST, and fell to 698.73 MiB at 19:00 with Omniverse and the daemon running. See the [workstation incident timeline](workstation.md) for the full readings and comparison limits.
- **Collection remained complete.** Both feeds had fresh rows at 11:45 EST. The evening audit found all 77 five-minute metrics batches from 11:35 to 17:55, each containing 176 distinct targets. The latest backup passed checksum and full decode; it predates the restart.
- **The bridge accepted light updates.** At 18:30 EST, a daemon cycle reported 123 changed and 89 unchanged lights for 106 nodes. A second cycle found all 212 unchanged. The later single-node check matched database identity, reachability, firing alerts and LED mesh materials for 10.192.20.106. A newer alert batch confirmed continued collection. Physical identity remains untested; the later watchdog test verified missing-update detection and recovery. See [scene checks](scene.md).
- **Three critical storage alerts remain.** The evening audit found a read-only filesystem on 10.192.20.106 and critical disk space on 129.174.21.88 and 10.192.20.21. No remediation was attempted.

## December 6, 2026
The memory investigation pointed toward retained thread objects in the Windows Update host, but did not prove the cause; attempted service stops did not release the memory. Database collection and the mapped-node reader were checked, while the app’s startup path and standalone simulation were distinguished from live telemetry. Remote-access recovery remained uncertain, the scheduled backup was readable, and C: was nearly full.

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
The review traced the five-minute collection pipeline and its historical gap, verified an isolated database restore and backup, and checked database storage, bridge reachability and the 106-node scene mapping. Omniverse later froze; closing it relieved some committed memory, but a large non-paged-pool buildup remained under investigation.

- **The collectors run on .22.** Both Python jobs start from root's cron schedule on R002U10 every five minutes and write to PostgreSQL on Zifu's Windows desktop. Opening Omniverse does not start collection. See [collection jobs](pipeline.md) for scripts, logs and checks.
- **A running schedule can still lose data.** The September database gap matched 5,349 consecutive failed collection runs. We added success timestamps after commit, two ETL freshness checks and a backup check. These detect failed jobs; they do not fill missing history.
- **The first restore worked.** We restored the manual backup into an isolated database and matched counts across all five tables. The first scheduled archive also completed. Restored application permissions and actual alert-email receipt still need testing.
- **The database lives on a USB SSD.** Zifu's desktop has 64 GB RAM. PostgreSQL stores its data in `F:\cidt` on the USB-connected Extreme SSD. C: and D: are SATA SSDs; E: is a SATA HDD. We have not established a drive failure.
- **A rendered scene is not proof of live data.** Omniverse opened `NamedScene_v4.usd`, but port 8811 had no bridge listener. The local database connection we identified belonged to psql. Live scene synchronization remained unverified.
- **Only 106 assets had scene paths.** The live inventory held 176 entries, of which 106 had distinct per-node paths. The OpenStack controller had no path. Even an existing path must be checked against the right object in the scene. See [asset mapping](scene.md).
- **Closing Omniverse relieved only part of the pressure.** System commitment fell from 83.1 GB to 42.7 GB after Kit closed. RAMMap still showed 18.85 GiB in the non-paged pool. We saved a Kit process dump before closing it; the pool investigation continued on December 6.

## December 4, 2026
Alert rules were refined to separate dashboard warnings from critical email and reduce duplicate noise; rule evaluation passed, but inbox delivery still needed a direct test. VictoriaMetrics remote writing was failing and its local archive was empty, so the stale configuration was removed; no verified remote history was found.

- **Warnings no longer all become email.** We separated dashboard warnings from critical email, reduced repeats and excluded duplicate root filesystem readings. Eleven rules passed evaluation before the three job checks were added. Inbox delivery still needs a direct test. See [alerts](alerts.md).
- **VictoriaMetrics was not a verified archive.** The configured remote writer repeatedly failed to connect, and its local data directory was empty. We removed the stale configuration. We found no verified historical remote copy to rely on.

## December 3, 2026
The team verified Prometheus on .22, extended its local retention and freed disk space by removing approved legacy datasets. Yahya restored the OpenStack controller, and the first recovery scrape was recorded; when the scene reflected that recovery was not verified.

- **Prometheus runs on 10.192.20.22.** We verified R002U10 as the monitoring host and changed local retention from 15 days to one year. Existing history remained queryable. A longer retention setting does not recreate data already deleted.
- **The controller's recovery was measurable.** Yahya brought `129.174.21.66` back online. The recorded boot and first successful scrape were about 42 seconds apart; later database checks located the first stored recovery row. We have no timestamped proof of when the scene displayed it. See the [controller recovery timeline](changes.md#december-3-2026).
- **Removing old datasets freed most of the disk.** Four approved legacy datasets were deleted, reducing root filesystem usage from 76% to 4%. A backup of those deleted datasets was not established.
