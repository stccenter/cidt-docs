# Change log
What we checked, what changed, and what we still cannot explain. Dates are the days of the investigation; these pages do not poll the live system.

## December 8, 2026

- **The model is visible in the docs.** New studio views render the preserved USD assembly, with simplified detail and neutral materials. The original CAD files remain in the private runtime repository.
- **Research provenance is clearer.** The archived 80 model attempts match Victor's poster totals. The original LM Studio runner and later OpenRouter regression suite are documented separately, with rerun requirements and the ASSIP internship context.
- **Navigation uses CIDT branding.** The supplied logo and icon identify the site; page titles follow “Docs · CIDT” and “Architecture · CIDT.” The opening group is Get started, and the workstation label's text encoding is corrected.


- **The template build is identified.** The checkout is `216e9253d827ecbefbd24e3d0fcc5251017b22c1`; release VERSION is `107.3+main.0.216e9253.local`. Neither missing texture was found in the cache search. A separate portable-scene plan is documented in the [handoff guide](handoff.md); implementation and clean-build validation remain pending.

- **The live asset snapshot is preserved.** All 29 bundle checksums matched. STC now holds nine live USD layers and the supplied Kit app/extension source, excluding two generated cache files. The two referenced texture paths are missing; NVIDIA material dependencies and the resolved build environment remain to be completed.
- **Both scene checks passed on the workstation.** Expired input changed two lights, an MCP annotation appeared and reset, and the original scene snapshot restored with zero mismatches. Yahya confirmed the visual transition.

- **Collector source is preserved under STC.** Credential-free copies of both deployed scripts, original hashes and dependency versions are now in the private runtime repository. Live cron paths remain unchanged.
- **The handoff distinguishes owned copies from verified installations.** Yahya Masri is the primary maintainer. The startup guide lists commands, configuration and asset locations; a backup maintainer and the live Kit/CAD completeness checks remain open.

## December 7, 2026
Yahya restarted Zifu's workstation in person. Collection recovered, remote access worked from home, and the bridge accepted light updates that evening. A retained-handle leak in the Windows Update host is the leading hypothesis; the root cause remains unconfirmed.

- **Empty alert polls now have a record.** The collector writes a batch timestamp and count atomically with its alert rows. Isolated PostgreSQL tests verified clearing, failure rollback and expiry. The updated workstation reader and local MCP smoke test subsequently passed. See [collection jobs](pipeline.md).
- **MCP works without a model host for tool testing.** The actual stdio server exposed 23 tools; three read-only tools succeeded against live PostgreSQL through .22. Model reasoning and spatial calls were not tested. See [MCP deployment](research.md).
- **Stale data gets an explicit state.** Runtime commit `897956b` adds violet indicators for observations older than 15 minutes and a 60-second watchdog for missing daemon updates. All 18 offline tests passed. On the workstation, the panel showed STALE at 89 seconds without updates and visible LEDs turned violet; after updates resumed it showed RECENT DATA with 0 stale/unknown and 0 unmatched. The later December 8 scene test used isolated expired input; no production writer was stopped. See [scene freshness](scene.md#stale-data-detection).

- **Memory pressure eased.** Non-paged pool fell from about 18.6 GB to 263 MB after reboot, reached 428 MB with Omniverse open, measured 867 MB at 17:54 EST, and fell to 698.73 MiB at 19:00 with Omniverse and the daemon running. See the [recovery timeline](workstation.md) for the full readings and comparison limits.
- **Collection remained complete.** Both feeds had fresh rows at 11:45 EST. The evening audit found all 77 five-minute metrics batches from 11:35 to 17:55, each containing 176 distinct targets. The latest backup passed checksum and full decode; it predates the restart.
- **The bridge accepted light updates.** At 18:30 EST, a daemon cycle reported 123 changed and 89 unchanged lights for 106 nodes. A second cycle found all 212 unchanged. The later single-node check matched database identity, reachability, firing alerts and LED mesh materials for 10.192.20.106. A newer alert batch confirmed continued collection. Physical identity remains untested; the later watchdog test verified missing-update detection and recovery. See [scene checks](scene.md).
- **STC now hosts the runtime.** Public docs moved to stccenter/cidt-docs; stccenter/cidt is private. Yahya switched the bridge and daemon to `D:\DCDT\cidt`. The dry run, two update cycles and six displayed continuous cycles succeeded.
- **Three critical storage alerts remain.** The evening audit found a read-only filesystem on 10.192.20.106 and critical disk space on 129.174.21.88 and 10.192.20.21. No remediation was attempted.
- **The custom domain is attached.** Vercel lists www.cidt.space on the CIDT project, with cidt.space redirecting to it. DNS was incomplete at the initial check.

## December 6, 2026
We found where most of the unexplained memory was going. We could not release it. The database kept collecting observations while we investigated.

- **The live reader can reach the database.** A daemon dry run returned 106 mapped nodes: 67 reachable and 39 unreachable. It selected 16 warnings and one critical severity; the critical node was reachable. It made no scene changes. See the [startup and dry-run findings](scene.md).
- **Both tables had recent observations.** At 18:46:58 EST, the newest metrics and alert capture were about 1 minute 56 seconds old. That fits the five-minute collection schedule, but does not verify every row or field.
- **Opening the app does not start this data path.** The source and built setup code matched and contained no CIDT reader startup. Victor's instructions require the bridge inside Composer and the daemon in a separate terminal. Bridge updates were tested on December 7.
- **The standalone simulation is a replay.** The separate D: script starts from historical row ID 1 and colors disk usage above 80%. It also changes instancing and material bindings. We have not established that it ran during the freeze.
- **Windows Update is the strongest lead.** PoolMon showed 15.44 GiB allocated to thread objects. The process hosting Windows Update held 4.62 million handles, about 94% of the system total. The numbers point toward retained thread handles, but we have not inspected their types or proved the cause. See the [memory investigation](workstation.md).
- **Stopping the service did not fix it.** Windows Update stayed at the same stop checkpoint. A targeted kill timed out, and an alternate PowerShell attempt hung too. The memory stayed allocated. We paused further attempts and did not restart the PC while Yahya was off campus.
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
- **The controller's recovery was measurable.** Yahya brought `129.174.21.66` back online. The recorded boot and first successful scrape were about 42 seconds apart; later database checks located the first stored recovery row. We have no timestamped proof of when the scene displayed it. See the [recovery timeline](recovery.md).
- **Removing old datasets freed most of the disk.** Four approved legacy datasets were deleted, reducing root filesystem usage from 76% to 4%. A backup of those deleted datasets was not established.
