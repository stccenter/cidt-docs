# Scene tests

We checked startup, followed one database row to its lights, then interrupted updates to test the watchdog. All dates below are in December 2026.

## Dec 5 · Kit startup

On December 5, My Data Center 0.1.0 rendered `[operator path withheld]` in RTX Real-Time mode. The Kit log shows application and renderer startup. The bridge suppresses routine request logging.

Kit printed the year 2395, while CMD on the workstation reported December 5, 2026 at 22:50:33.49. The discrepancy remains unexplained; do not use those Kit timestamps to measure delays. Missing environment textures and a warning about an object under Rack_07 are separate rendering issues. Neither establishes a database failure.

A workstation check around 22:50 EST could not connect to `http://[address withheld]/command`, and `netstat` showed no listener on port 8811. PostgreSQL was listening on port 5432. The observed local database client was an idle `psql.exe` session, not Omniverse. The application subsequently became unresponsive and was closed after a process dump was captured; see the [memory investigation](memory.md).

## Dec 6 · Startup path

Yahya inspected the workstation checkout at `[operator path withheld]`. Git reported commit `886baad68f890aa1a680ef86a4a2f814a94ed0fb` with no working-tree changes.

The custom Kit app lives under `[operator path withheld]`. Its release launcher references `apps/stc.datacenter.kit`. File comparisons found no differences between the source and built app configuration, or between the source and built `stc.datacenter_setup_extension` Python implementation. That extension configures menus, layout, rendering preferences and stage setup. It does not start a PostgreSQL reader, the command bridge or the status daemon.

The app configuration sets the Omniverse HTTP transport port to **8111**. The CIDT command bridge uses **8811**.

### Live updates

The workstation README specifies two separate steps:

1. In Omniverse, open **Developer > Script Editor** and run `mcp_files/kit_scripts/HTTPthreading.py` to start the command bridge.
2. In a regular terminal, run `mcp_files/status_daemon.py` to read PostgreSQL and send LED states. The default delay between completed cycles is 15 seconds; query and request time add to the cycle duration.

Start both components manually; no automatic launcher has been verified. An LLM is not required.

### Historical replay

`[operator path withheld]` is separate from Victor's live daemon. Despite its `RealTimeLogSimulator` class name, it reads `server_metrics_history` from ID 1, buffers 1,000 rows and processes one record per 0.4-second tick. It has a five-minute stop check and does not reproduce the intervals between stored timestamps. Its synchronous database and geometry work can delay the loop and interface.

The replay uses a hardcoded IP-to-cluster mapping and colors clusters based only on disk usage above 80%. It does not check reachability or freshness; missing disk values follow the same gray-color path as values below the threshold. It disables instancing and removes material bindings before setting mesh colors. Those edits may persist if the affected scene layer is saved. Inspect or test it on a copy of the scene. This code review does not establish that the script caused the freeze or was running during it.

### Daemon dry run

Yahya ran `python status_daemon.py --dry-run` in `[operator path withheld]`. It completed a database query and produced **106 mapped-node states**, without contacting the bridge or changing the scene.

| Computed state | Nodes |
| --- | ---: |
| Reachable | 67 |
| Unreachable | 39 |
| Warning severity selected | 16 |
| Critical severity selected | 1 |
| No severity selected | 89 |

Reachability and severity are separate dimensions, so the two groups of counts overlap. The critical node was reachable. These are the daemon's selected states; see [display modes](scene.md#display-modes) for the limits of these readings.

### 18:46:58 EST · Data age

A follow-up query through the daemon's database helper returned:

| Reading | Timestamp |
| --- | --- |
| Database clock | December 6, 2026, 18:46:58.248698 EST |
| Latest current metrics | December 6, 2026, 23:45:02.264488 UTC |
| Latest alert capture | December 6, 2026, 23:45:02.144594 UTC |

The metrics and alert timestamps correspond to about 18:45:02 EST, roughly **1 minute 56 seconds** before the database-clock reading. That is consistent with the five-minute collection schedule. These maximum timestamps establish recent data in both tables, not freshness of every individual field or node.

The December 6 checks verified collection and database reads. Bridge update results from December 7 appear below.

## Earlier tests

Earlier experiments captured by Yahya.

### Python edits

![Omniverse test UI reports creating and coloring World McpTestCube, with the cube visible in the stage tree](assets/omniverse-test-cube.png)

*A local Python UI-thread test creates and colors `/World/McpTestCube`. External MCP access and database updates were not tested here. Capture date unknown.*

### Hardware highlights

*Bridge startup and highlighted rack geometry in a session with July 17, 2026 console timestamps. The action producing the highlight and database synchronization were not verified.*

## Dec 7 · Bridge updates

Yahya opened **Developer > Script Editor** and ran the bridge. Its startup message reported listening on `[address withheld]`. Two single-cycle daemon runs from PowerShell on the workstation then returned:

```text
18:30:40 — 106 nodes -> changed 123, cleared 0, unchanged 89
18:31:08 — 106 nodes -> changed 0, cleared 0, unchanged 212
```

The 106 mapped nodes have 212 power and alert lights. The first cycle reported applying changes through the bridge; the second found all 212 lights unchanged. Neither run reported unmatched paths. This verifies that the daemon could read the database and receive successful bridge responses applying light states in that session. The single-node checks below examine database identity, freshness and LED materials. Physical hardware identity remains untested. The later watchdog test is recorded below. Continuing updates require the daemon loop, not repeated manual single-cycle commands.

## STC checkout

The public documentation is [stccenter/cidt-docs](https://github.com/stccenter/cidt-docs). Runtime code now has its own private [stccenter/cidt](https://github.com/stccenter/cidt) repository, imported from the workstation's checked source revision with Victor Cao and Yahya Masri attribution. Prior credential-bearing history was not imported.

Yahya cloned the private STC repository to `[operator path withheld]`, copied the local configuration and successfully ran the daemon dry run. It returned 106 states: 67 reachable, 39 unreachable, 16 warnings and one critical severity. Yahya confirmed loading the bridge from the STC checkout, and both single-cycle and continuous daemon runs succeeded. Retain `[operator path withheld]` for rollback. The CAD scene and Kit launcher stay at their existing paths.

## Dec 7 · One node

The test covered `[address withheld]`, mapped in PostgreSQL to:

```text
/World/Rack_02/Cluster_12/Cluster/tn__Node31_h6i6Q
```

### Runtime output

```text
[18:46:55] 106 nodes -> changed 123, cleared 0, unchanged 89
[18:47:06] 106 nodes -> changed 0, cleared 0, unchanged 212
status daemon: polling every 15s, bridge http://[address withheld]/command
```

Six displayed cycles from 18:47:30 through 18:48:45 EST each reported 212 unchanged lights and no unmatched paths.

*The daemon runs from D:\DCDT\cidt and receives successful bridge responses. Unchanged counts indicate unchanged selected states, not the age of the source data.*

### Light materials

Yahya selected the mapped node in Omniverse and framed it with F. The bridge maps Node31 to the upper-left power and alert LEDs. The alert appeared red; the lit power LED appeared pale mint/white.

*Selected scene object for 10.192.20.106. The orange outline marks selection; it is not the alert indicator.*

The bridge binds materials to child meshes. Inspecting those meshes in the Script Editor returned:

```text
Light_Power_2/.../Light_Power/Mesh -> /World/_StatusMaterials/up
Light2_Red/.../Light2_Red/Mesh -> /World/_StatusMaterials/critical
```

*The two mesh results verify the applied states. The older UNBOUND line above them came from inspecting a parent object.*

### Database match

We checked the database in a second PowerShell tab while the daemon continued updating.

| Check | Result |
| --- | --- |
| Inventory identity | [address withheld] mapped to the selected node path |
| Reachability | up = 1 |
| Metrics timestamp (UTC) | 2026-12-07 23:50:01.822015 |
| Metrics age when queried | 273.079624 seconds (4 minutes 33 seconds) |
| Root filesystem alert | FilesystemReadOnly, firing, critical, mountpoint / |
| NFS alert | NFSDeviceError, firing, warning, mountpoint /data |
| First alert capture (UTC) | 2026-12-07 23:50:01.676810; age 300.637722 seconds |
| Follow-up alert capture (UTC) | 2026-12-07 23:55:02.174400; age 141.840536 seconds |

The follow-up query returned the same two firing alerts in a newer batch. Reachability matched the up material, and the firing critical alert matched the red alert material. The observations were collected sequentially, not as a synchronized latency measurement.

### Test scope

This check covered one database mapping. Physical rack identity, the other mappings and transition latency remain open.

## Stale data

Runtime commit `897956b` adds two checks:

- **Database age.** Power and alert channels independently become violet when observations are missing or older than 15 minutes. Only firing alerts contribute severity.
- **Daemon heartbeat.** After 60 seconds without a successful update, the bridge marks the last received nodes violet. A CIDT data status window shows waiting, recent, stale or unverified status. A successful update restores reported states.

Both the bridge and daemon must be updated together. Pull the private repository, reload `mcp_files/kit_scripts/HTTPthreading.py` through **Developer → Script Editor**, then restart `python status_daemon.py` from `mcp_files`.

Nine new offline tests and nine existing scene-restore tests passed. The watchdog depends on Kit’s main loop and cannot run if Kit freezes. We checked empty alert batches in temporary tables before updating the reader.

### Dec 7 · Watchdog

Yahya updated the STC checkout and reloaded the bridge through **Developer → Script Editor**. He used PowerShell for the test.

The supplied output was:

```text
[bridge] stopped previous instance
[bridge] listening on [address withheld] - ops: ... set_light_states ...
[23:22:42] 106 nodes (0 stale/unknown) -> changed 123, cleared 0, unchanged 89
```

The bridge operation list is abbreviated above. The daemon result is transcribed as supplied; its local time is EST.

*The initial panel shows RECENT DATA, 0 stale/unknown, 0 unmatched and a last update 16 seconds earlier.*

After the single cycle, Yahya left Omniverse open without further daemon updates. The next screenshot shows:

```text
STALE: no daemon update for 89s. Violet = unknown, not down.
```

*The visible mapped LEDs changed to violet. This captures the expired state at 89 seconds; it does not measure the exact frame when the 60-second threshold was crossed.*

We resumed continuous updates in PowerShell.

*The recovery screenshot shows RECENT DATA, 0 stale/unknown, 0 unmatched and last update 4 seconds ago. Violet indicators reverted to reported states. No post-restart terminal output was supplied for this step.*

This test verifies loss-of-daemon detection and visible recovery on the workstation. It did not stop the collectors or prove database-age expiry, all-node physical identity, or exact recovery latency. Keep the daemon running for continuous updates.

### Dec 7 · Alert reader

Yahya fast-forwarded the workstation from `897956b` to `ee2f886`, then ran `python status_daemon.py --once` and `python status_daemon.py` from `[operator path withheld]`.

```text
[23:48:32] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:48:43] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:48:58] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:49:13] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:49:28] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
```

*The status window reports RECENT DATA, 0 stale/unknown, 0 unmatched and last update 2 seconds ago. This verifies the updated reader operates against the migrated database; it does not force an empty production batch.*

## Dec 8 · Expiry and reset

We ran the isolated expiry and reversible MCP tests from `21f9333` on the workstation. The checks passed. Two lights changed with 210 unchanged, the MCP annotation existed then was absent after reset, and snapshot restoration returned restored=true with no mismatches. Yahya confirmed the violet-to-normal visual transition. See the [startup and handoff guide](handoff.md).
