# Change log
What we checked, what changed, and what we still cannot explain. Dates are the days of the investigation; these pages do not poll the live system.

## December 7, 2026
Yahya restarted Zifu's workstation in person at Research Hall 255B. Memory pressure eased and both database feeds resumed. The cause and live scene synchronization remain unverified.

- **The bridge accepted live light updates.** At 18:30 EST, one daemon cycle reported 123 changed and 89 unchanged lights for 106 mapped nodes. A second cycle found all 212 unchanged, with no unmatched paths reported. Visual identity and stale-data behavior still need verification. See [scene checks](scene.md).
- **Documentation and runtime now have separate repositories.** The public repository is stccenter/cidt-docs. The new stccenter/cidt is private and contains the checked runtime snapshot with contributor attribution. Yahya successfully cloned it to `D:\DCDT\cidt`; local configuration and runtime verification are next.
- **Collection stayed complete after restart.** The evening SSH audit found all 77 five-minute metrics batches from 11:35 to 17:55 EST, each with 176 distinct targets. Both database feeds were fresh. The latest backup passed checksum and full decode, but predates the restart.
- **Remote access works again.** Yahya connected from home. At 17:54 EST, non-paged pool was 867 MB with 55 GB RAM available. The pool increased from the morning baseline, but the old multi-GB pressure had not returned at this checkpoint.
- **The scene connection is still unverified.** Port 8811 timed out from .22 on both workstation addresses. This does not establish whether the bridge is stopped or blocked by the network. Three separate critical storage alerts remained active on other servers; see the [evening audit](workstation.md).
- **The restart relieved the pool buildup.** Non-paged pool fell from about 18.6 GB to 263 MB at 11:40 EST before reopening Omniverse. It was 428 MB at 11:57 with Omniverse open. See the [recovery checkpoints](workstation.md).
- **Both feeds wrote fresh rows.** PostgreSQL returned metrics and alert timestamps around 16:45:02 UTC (11:45 EST). This verifies resumed writes, not every later cycle or expected row. Yahya did not access or restart .22 during the visit.
- **The later checkpoint looked quiet.** At 13:10 EST, two photos from one checkpoint showed about 10% RAM use and 95,154–95,696 system handles. They do not establish later non-paged pool or whether Omniverse was open. The earlier 4.62 million handles belonged to one process, not the same counter.
- **Recovery does not establish the cause.** Windows Update remains a lead. Recurrence and live scene synchronization remain unverified; Remote Desktop reconnect was confirmed in the evening. The earlier .66 controller outage is separate.
- **The custom domain is attached.** Vercel lists www.cidt.space on the CIDT project, with cidt.space redirecting to it. DNS configuration is still incomplete; the existing Vercel address remains available.

## December 6, 2026
We found where most of the unexplained memory was going. We could not release it. The database kept collecting observations while we investigated.

- **Workstation access is documented.** Added commands to open Omniverse and connect to `cidt_db`, including a CMD fallback when PowerShell hangs. Passwords remain outside the published guide.
- **The docs now show the hardware and experiments.** Added a physical rack photo, an example fleet-summary response, a local test-cube UI and a historical bridge screenshot. Captions distinguish what each image shows from what still needs verification.
- **The live reader can reach the database.** A daemon dry run returned 106 mapped nodes: 67 reachable and 39 unreachable. It selected 16 warnings and one critical severity; the critical node was reachable. It made no scene changes. See the [startup and dry-run findings](scene.md).
- **Both tables had recent observations.** At 18:46:58 EST, the newest metrics and alert capture were about 1 minute 56 seconds old. That fits the five-minute collection schedule, but does not verify every row or field.
- **Opening the app does not start this data path.** The source and built setup code matched and contained no CIDT reader startup. Victor's instructions require the bridge inside Composer and the daemon in a separate terminal. The bridge-to-scene step remains untested.
- **The standalone simulation is a replay.** The separate D: script starts from historical row ID 1 and colors disk usage above 80%. It also changes instancing and material bindings. We have not established that it ran during the freeze.
- **Windows Update is the strongest lead.** PoolMon showed 15.44 GiB allocated to thread objects. The process hosting Windows Update held 4.62 million handles, about 94% of the system total. The numbers point toward retained thread handles, but we have not inspected their types or proved the cause. See the [memory investigation](workstation.md).
- **Stopping the service did not fix it.** Windows Update stayed at the same stop checkpoint. A targeted kill timed out, and an alternate PowerShell attempt hung too. The memory stayed allocated. We paused further attempts and did not restart the PC while Yahya was off campus.
- **Remote access needs a recovery plan.** The newest supplied installer event was an October 23 start for Chrome Remote Desktop's update, with no later completion in the supplied output. The installer counters did not move during our check. We left it alone and extracted PoolMon from the downloaded WDK files instead.
- **Collection was still working.** At 17:54 EST, R002U10 (`10.192.20.22`) could query PostgreSQL on Zifu's desktop. The latest data was four minutes old. Each of the last six batches contained all 176 targets, including those whose scrapes failed.
- **Today's backup was readable.** The scheduled copy completed at 03:18 EST. Its checksum and full archive decode passed. This checks the file; we have not restored this particular copy into a database. See [backups](backup.md).
- **C: has little room left.** Windows reported about 4.40 GiB free on the system drive. The mostly empty F: database drive does not give C: more space.

## December 5, 2026
We traced the collection pipeline, tested a database restore, and checked what the 3D scene was actually connected to. Later, Omniverse froze and exposed a second memory problem.

- **The collectors run on .22.** Both Python jobs start from root's cron schedule on R002U10 every five minutes and write to PostgreSQL on Zifu's Windows desktop. Opening Omniverse does not start collection. The [collection page](pipeline.md) now lists the scripts, logs and checks.
- **A running schedule can still lose data.** The September database gap matched 5,349 consecutive failed collection runs. We added success timestamps after commit, two ETL freshness checks and a backup check. These detect failed jobs; they do not fill missing history.
- **The first restore worked.** We restored the manual backup into an isolated database and matched counts across all five tables. The first scheduled archive also completed. Restored application permissions and actual alert-email receipt still need testing.
- **The database lives on a USB SSD.** Zifu's desktop has 64 GB RAM. PostgreSQL stores its data in `F:\cidt` on the USB-connected Extreme SSD. C: and D: are SATA SSDs; E: is a SATA HDD. We have not established a drive failure.
- **A rendered scene is not proof of live data.** Omniverse opened `NamedScene_v4.usd`, but port 8811 had no bridge listener. The local database connection we identified belonged to psql. Live scene synchronization remained unverified.
- **Only 106 assets had scene paths.** The live inventory held 176 entries, of which 106 had distinct per-node paths. The OpenStack controller had no path. Even an existing path must be checked against the right object in the scene. See [asset mapping](scene.md).
- **Closing Omniverse relieved only part of the pressure.** System commitment fell from 83.1 GB to 42.7 GB after Kit closed. RAMMap still showed 18.85 GiB in the non-paged pool. We saved a Kit process dump before closing it; the pool investigation continued on December 6.
- **The project record now includes the research.** Added Yahya's log benchmark, Emily Ma's two abstracts, and Victor Cao's abstract and poster under [Research](publications.md). The awareness evaluation remains a proposal, not a completed paper. GitHub and the localhost reader use the same documentation source.

## December 4, 2026
We reduced alert noise and removed a remote-storage configuration that was no longer working.

- **Warnings no longer all become email.** We separated dashboard warnings from critical email, reduced repeats and excluded duplicate root filesystem readings. Eleven rules passed evaluation before the three job checks were added. Inbox delivery still needs a direct test. See [alerts](alerts.md).
- **VictoriaMetrics was not a verified archive.** The configured remote writer repeatedly failed to connect, and its local data directory was empty. We removed the stale configuration. We found no verified historical remote copy to rely on.

## December 3, 2026
We confirmed the monitoring host, extended retention and recovered disk space. Yahya also brought the OpenStack controller back online.

- **Prometheus runs on 10.192.20.22.** We verified R002U10 as the monitoring host and changed local retention from 15 days to one year. Existing history remained queryable. A longer retention setting does not recreate data already deleted.
- **The controller's recovery was measurable.** Yahya brought `129.174.21.66` back online. The recorded boot and first successful scrape were about 42 seconds apart; later database checks located the first stored recovery row. We have no timestamped proof of when the scene displayed it. See the [recovery timeline](recovery.md).
- **Removing old datasets freed most of the disk.** Four approved legacy datasets were deleted, reducing root filesystem usage from 76% to 4%. A backup of those deleted datasets was not established.
