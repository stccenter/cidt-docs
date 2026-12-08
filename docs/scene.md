# Omniverse and asset mapping
The scene gives each measurement a physical context. A rack position lets an administrator locate the affected hardware. That only works when the selected object represents the correct machine.

## Inside the model

![Detail of the rack geometry rendered from the supplied USD assembly](assets/cad-rack-detail.png)

*Rack geometry from the December 8 asset handoff. Original placement is preserved; small geometry is simplified and a neutral material replaces the workstation materials for this documentation render. Colors here do not encode telemetry.*

## The mapping chain
CIDT uses the IP address to find an inventory row, then reads scene_object_path to locate the corresponding object in Omniverse. NamedScene_v4.usd is the main scene. Cluster.usd contains cluster geometry.
## What is open on the workstation
On December 5, My Data Center 0.1.0 rendered `D:\DCDT\CAD_files\NamedScene_v4.usd` in RTX Real-Time mode. The Kit log shows application and renderer startup. The bridge suppresses routine request logging.

Kit printed the year 2395, while CMD on the workstation reported December 5, 2026 at 22:50:33.49. The discrepancy remains unexplained; do not use those Kit timestamps to measure delays. Missing environment textures and a warning about an object under Rack_07 are separate rendering issues. Neither establishes a database failure.

A workstation check around 22:50 EST could not connect to `http://100.69.92.1:8811/command`, and `netstat` showed no listener on port 8811. PostgreSQL was listening on port 5432. The observed local database client was an idle `psql.exe` session, not Omniverse. The application subsequently became unresponsive and was closed after a process dump was captured; see the [memory investigation](workstation.md).

## What the live inventory covers
On December 5 at 22:35 Eastern, PostgreSQL held 176 inventory rows. **106 had distinct per-node paths (60.2%).** Of those 106, 67 endpoints responded and 39 failed their most recent scrape. Another 70 inventory entries lacked a path, including 46 responding endpoints. A path in PostgreSQL still needs to resolve to the correct physical asset in the loaded scene.

The December audit compared two files at [the workstation’s last observed commit](https://github.com/VictorC55/CIDT/tree/886baad). The mapping CSV contained 180 IPs and 110 paths. All 176 inventory IPs appeared in it, with 106 mapped. The extra four mapped addresses explain the count difference. The inventory CSV itself had empty paths, so loading it alone cannot reproduce the live mappings.

## Two different live displays
The components below were inspected at commit 886baad.

| Component | What it actually reads and changes |
| --- | --- |
| [Status daemon](https://github.com/VictorC55/CIDT/blob/886baad/mcp_files/status_daemon.py) | Every 15 seconds by default, joins inventory to current reachability and the latest alert batch. Sends per-node states for matching scene paths to the bridge. |
| [Kit bridge](https://github.com/VictorC55/CIDT/blob/886baad/mcp_files/kit_scripts/HTTPthreading.py) | Receives scene commands and updates separate power and alert LEDs. The power input is scrape reachability, not a physical power sensor. |
| [Live disk visualization](https://github.com/VictorC55/CIDT/blob/886baad/simulation_files/omniverse_simulation_live.py) | Polls disk usage every ten seconds. If any member exceeds 80% used, it flags the cluster. This can happen without a critical disk email. |
| [Historical replay](https://github.com/VictorC55/CIDT/blob/886baad/simulation_files/omniverse_simulation_history.py) | Reads stored history for replay. Verify which mode is active before measuring live delay. |

The [reconnection change](https://github.com/VictorC55/CIDT/commit/a46da9b) is on a separate branch. The observed live disk script catches errors but can keep displaying its last successful snapshot. Verify the running revision before relying on automatic reconnection.

## Where a display can mislead
The audited historical daemon did not check row age and included pending alerts. Runtime commit `897956b` adds age checks and filters to firing alerts. The later explicit-batch migration records zero-alert success; updated readers are required. See [collection jobs](pipeline.md).

## Preserving operator intent
The status daemon polls every 15 seconds by default. A manual highlight could be overwritten on the next refresh. The proposed design assigns LED state to automatic updates and body color, camera position and visibility to diagnostic actions. Test a refresh during a highlight, then reset the view and verify that live status survives.

## What to verify next
Capture a database change, the daemon read and the first correct rendered frame. A 15-second poll cannot make five-minute input data more recent.

## December 6: tracing the startup path
Yahya inspected the workstation checkout at `D:\DCDT\victor_code`. Git reported commit `886baad68f890aa1a680ef86a4a2f814a94ed0fb` with no working-tree changes.

The custom Kit app lives under `C:\Users\Omniverse\Documents\kit-app-template`. Its release launcher references `apps/stc.datacenter.kit`. File comparisons found no differences between the source and built app configuration, or between the source and built `stc.datacenter_setup_extension` Python implementation. That extension configures menus, layout, rendering preferences and stage setup. It does not start a PostgreSQL reader, the command bridge or the status daemon.

The app configuration sets the Omniverse HTTP transport port to **8111**. The CIDT command bridge uses **8811**.

### The documented live startup sequence
The workstation README specifies two separate steps:

1. In Omniverse, open **Developer > Script Editor** and run `mcp_files/kit_scripts/HTTPthreading.py` to start the command bridge.
2. In a regular terminal, run `mcp_files/status_daemon.py` to read PostgreSQL and send LED states. The default delay between completed cycles is 15 seconds; query and request time add to the cycle duration.

Start both components manually; no automatic launcher has been verified. An LLM is not required.

### The standalone script is a historical replay
`D:\DCDT\omniverse_simulation.py` is separate from Victor's live daemon. Despite its `RealTimeLogSimulator` class name, it reads `server_metrics_history` from ID 1, buffers 1,000 rows and processes one record per 0.4-second tick. It has a five-minute stop check and does not reproduce the intervals between stored timestamps. Its synchronous database and geometry work can delay the loop and interface.

The replay uses a hardcoded IP-to-cluster mapping and colors clusters based only on disk usage above 80%. It does not check reachability or freshness; missing disk values follow the same gray-color path as values below the threshold. It disables instancing and removes material bindings before setting mesh colors. Those edits may persist if the affected scene layer is saved. Inspect or test it on a copy of the scene. This code review does not establish that the script caused the freeze or was running during it.

### The daemon dry run succeeded
Yahya ran `python status_daemon.py --dry-run` in `D:\DCDT\victor_code\mcp_files`. It completed a database query and produced **106 mapped-node states**, without contacting the bridge or changing the scene.

| Computed state | Nodes |
| --- | ---: |
| Reachable | 67 |
| Unreachable | 39 |
| Warning severity selected | 16 |
| Critical severity selected | 1 |
| No severity selected | 89 |

Reachability and severity are separate dimensions, so the two groups of counts overlap. The critical node was reachable. These are the daemon's selected states; the alert and freshness limitations are described above.

### Freshness checked at 18:46:58 EST
A follow-up query through the daemon's database helper returned:

| Reading | Timestamp |
| --- | --- |
| Database clock | December 6, 2026, 18:46:58.248698 EST |
| Latest current metrics | December 6, 2026, 23:45:02.264488 UTC |
| Latest alert capture | December 6, 2026, 23:45:02.144594 UTC |

The metrics and alert timestamps correspond to about 18:45:02 EST, roughly **1 minute 56 seconds** before the database-clock reading. That is consistent with the five-minute collection schedule. These maximum timestamps establish recent data in both tables, not freshness of every individual field or node.

The December 6 checks verified collection and database reads. Bridge update results from December 7 appear below.

## Earlier scene-control demonstrations
Earlier experiments captured by Yahya.

### A local Python scene-editing test
![Omniverse test UI reports creating and coloring World McpTestCube, with the cube visible in the stage tree](assets/omniverse-test-cube.png)

*A local Python UI-thread test creates and colors `/World/McpTestCube`. External MCP access and database updates were not tested here. Capture date unknown.*

### A bridge session and highlighted hardware
![Omniverse rack close-up with orange highlighted geometry and a bridge listening message on port 8811](assets/omniverse-bridge-highlight.png)

*Bridge startup and highlighted rack geometry in a session with July 17, 2026 console timestamps. The action producing the highlight and database synchronization were not verified.*

## December 7: bridge and daemon update confirmed
Yahya opened **Developer > Script Editor** and ran the bridge. Its startup message reported listening on `100.69.92.1:8811`. Two single-cycle daemon runs from PowerShell on the workstation then returned:

```text
18:30:40 — 106 nodes -> changed 123, cleared 0, unchanged 89
18:31:08 — 106 nodes -> changed 0, cleared 0, unchanged 212
```

The 106 mapped nodes have 212 power and alert lights. The first cycle reported applying changes through the bridge; the second found all 212 lights unchanged. Neither run reported unmatched paths. This verifies that the daemon could read the database and receive successful bridge responses applying light states in that session. The single-node checks below examine database identity, freshness and LED materials. Physical hardware identity remains untested. The later watchdog test is recorded below. Continuing updates require the daemon loop, not repeated manual single-cycle commands.

## STC repository and workstation transition
The public documentation is [stccenter/cidt-docs](https://github.com/stccenter/cidt-docs). Runtime code now has its own private [stccenter/cidt](https://github.com/stccenter/cidt) repository, imported from the workstation's checked source revision with Victor Cao and Yahya Masri attribution. Prior credential-bearing history was not imported.

Yahya cloned the private STC repository to `D:\DCDT\cidt`, copied the local configuration and successfully ran the daemon dry run. It returned 106 states: 67 reachable, 39 unreachable, 16 warnings and one critical severity. Yahya confirmed loading the bridge from the STC checkout, and both single-cycle and continuous daemon runs succeeded. Retain `D:\DCDT\victor_code` for rollback. The CAD scene and Kit launcher stay at their existing paths.

## December 7: one node checked from database to scene
The test covered `10.192.20.106`, mapped in PostgreSQL to:

```text
/World/Rack_02/Cluster_12/Cluster/tn__Node31_h6i6Q
```

### STC runtime commands and results
In PowerShell on Zifu's workstation:

```powershell
cd D:\DCDT\cidt\mcp_files
python status_daemon.py --once
python status_daemon.py --once
python status_daemon.py
```

```text
[18:46:55] 106 nodes -> changed 123, cleared 0, unchanged 89
[18:47:06] 106 nodes -> changed 0, cleared 0, unchanged 212
status daemon: polling every 15s, bridge http://100.69.92.1:8811/command
```

Six displayed cycles from 18:47:30 through 18:48:45 EST each reported 212 unchanged lights and no unmatched paths.

![Omniverse scene alongside the STC daemon running in PowerShell with successful fifteen-second cycles](assets/stc-daemon-live-dec7.png)

*The daemon runs from D:\DCDT\cidt and receives successful bridge responses. Unchanged counts indicate unchanged selected states, not the age of the source data.*

### Visible lights and material bindings
Yahya selected the mapped node in Omniverse and framed it with F. The bridge maps Node31 to the upper-left power and alert LEDs. The alert appeared red; the lit power LED appeared pale mint/white.

![Selected node in Rack 02 Cluster 12 with a red alert light beside its illuminated power light](assets/node106-leds-dec7.png)

*Selected scene object for 10.192.20.106. The orange outline marks selection; it is not the alert indicator.*

The bridge binds materials to child meshes. Inspecting those meshes in the Script Editor returned:

```text
Light_Power_2/.../Light_Power/Mesh -> /World/_StatusMaterials/up
Light2_Red/.../Light2_Red/Mesh -> /World/_StatusMaterials/critical
```

![Script Editor output confirming up and critical material bindings on the selected LEDs' child meshes](assets/node106-material-bindings-dec7.png)

*The two mesh results verify the applied states. The older UNBOUND line above them came from inspecting a parent object.*

### Database identity and freshness
These read-only commands ran in a second PowerShell tab while the daemon continued updating:

```powershell
cd D:\DCDT\cidt\mcp_files
python -c "from db import query; print(query('SELECT ip, scene_object_path FROM server_inventory WHERE scene_object_path = %s', ('/World/Rack_02/Cluster_12/Cluster/tn__Node31_h6i6Q',)))"
python -c "from db import query; print(query('SELECT ip, up, timestamp, (CURRENT_TIMESTAMP AT TIME ZONE %s) - timestamp AS data_age FROM server_metrics_current WHERE ip = %s', ('UTC', '10.192.20.106')))"
python -c "from db import query; print(query('SELECT alertname, alertstate, severity, mountpoint, captured_at, (CURRENT_TIMESTAMP AT TIME ZONE %s) - captured_at AS data_age FROM alert_snapshots WHERE ip = %s AND captured_at = (SELECT MAX(captured_at) FROM alert_snapshots)', ('UTC', '10.192.20.106')))"
```

| Check | Result |
| --- | --- |
| Inventory identity | 10.192.20.106 mapped to the selected node path |
| Reachability | up = 1 |
| Metrics timestamp (UTC) | 2026-12-07 23:50:01.822015 |
| Metrics age when queried | 273.079624 seconds (4 minutes 33 seconds) |
| Root filesystem alert | FilesystemReadOnly, firing, critical, mountpoint / |
| NFS alert | NFSDeviceError, firing, warning, mountpoint /data |
| First alert capture (UTC) | 2026-12-07 23:50:01.676810; age 300.637722 seconds |
| Follow-up alert capture (UTC) | 2026-12-07 23:55:02.174400; age 141.840536 seconds |

The follow-up query returned the same two firing alerts in a newer batch. Reachability matched the up material, and the firing critical alert matched the red alert material. The observations were collected sequentially, not as a synchronized latency measurement.

### Scope and next test
This verifies consistency for one database-mapped scene node. Physical rack identity, all other node mappings and transition latency remain untested. The later watchdog test below checks loss and recovery of daemon updates; database-age expiry still needs a workstation test with isolated input.

## Stale-data detection

Runtime commit `897956b` adds two checks:

- **Database age.** Power and alert channels independently become violet when observations are missing or older than 15 minutes. Only firing alerts contribute severity.
- **Daemon heartbeat.** After 60 seconds without a successful update, the bridge marks the last received nodes violet. A CIDT data status window shows waiting, recent, stale or unverified status. A successful update restores reported states.

Both the bridge and daemon must be updated together. Pull the private repository, reload `mcp_files/kit_scripts/HTTPthreading.py` through **Developer → Script Editor**, then restart `python status_daemon.py` from `mcp_files`.

Nine new offline tests and nine existing scene-restore tests passed. The workstation test below also verifies watchdog rendering and recovery. The 15-minute database-age expiry remains tested offline only. The watchdog cannot run while Kit's main loop is frozen. The subsequent explicit-batch migration addresses empty successful alert polls. Its database behavior was tested in temporary tables; rollout to the workstation reader remains required.

### December 7: watchdog expiry and recovery on the workstation

Yahya updated the STC checkout and reloaded the bridge through **Developer → Script Editor**. These commands ran in PowerShell:

```powershell
cd D:\DCDT\cidt
git pull --ff-only
```

Open and run `D:\DCDT\cidt\mcp_files\kit_scripts\HTTPthreading.py` in the Script Editor, then run:

```powershell
cd D:\DCDT\cidt\mcp_files
python status_daemon.py --once
```

The supplied output was:

```text
[bridge] stopped previous instance
[bridge] listening on 100.69.92.1:8811 - ops: ... set_light_states ...
[23:22:42] 106 nodes (0 stale/unknown) -> changed 123, cleared 0, unchanged 89
```

The bridge operation list is abbreviated above. The daemon result is transcribed as supplied; its local time is EST.

![Initial CIDT data status window reporting recent data and zero unmatched nodes](assets/freshness-startup-dec7.png)

*The initial panel shows RECENT DATA, 0 stale/unknown, 0 unmatched and a last update 16 seconds earlier.*

After the single cycle, Yahya left Omniverse open without further daemon updates. The next screenshot shows:

```text
STALE: no daemon update for 89s. Violet = unknown, not down.
```

![CIDT status panel reporting no daemon update for 89 seconds with violet rack LEDs](assets/watchdog-stale-dec7.png)

*The visible mapped LEDs changed to violet. This captures the expired state at 89 seconds; it does not measure the exact frame when the 60-second threshold was crossed.*

The recovery step was to resume continuous updates in PowerShell:

```powershell
python status_daemon.py
```

![CIDT status panel back to recent data with normal light states after updates resume](assets/watchdog-recovered-dec7.png)

*The recovery screenshot shows RECENT DATA, 0 stale/unknown, 0 unmatched and last update 4 seconds ago. Violet indicators reverted to reported states. No post-restart terminal output was supplied for this step.*

This test verifies loss-of-daemon detection and visible recovery on the workstation. It did not stop the collectors or prove database-age expiry, all-node physical identity, or exact recovery latency. Keep the daemon running for continuous updates.

### December 7: explicit-batch reader running

Yahya fast-forwarded the workstation from `897956b` to `ee2f886`, then ran `python status_daemon.py --once` and `python status_daemon.py` from `D:\DCDT\cidt\mcp_files`.

```text
[23:48:32] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:48:43] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:48:58] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:49:13] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
[23:49:28] 106 nodes (0 stale/unknown) -> changed 0, cleared 0, unchanged 212
```

![Updated workstation reader running with recent data and successful repeated cycles](assets/alert-batch-reader-live-dec7.png)

*The status window reports RECENT DATA, 0 stale/unknown, 0 unmatched and last update 2 seconds ago. This verifies the updated reader operates against the migrated database; it does not force an empty production batch.*

The subsequent isolated-expiry and reversible MCP scene tests are prepared in runtime `21f9333`; live execution subsequently passed: two lights changed with 210 unchanged, the MCP annotation existed then was absent after reset, and snapshot restoration returned restored=true with no mismatches. Yahya confirmed the violet-to-normal visual transition. See the [startup and handoff guide](handoff.md).
