# Omniverse and asset mapping
The scene gives each measurement a physical context. A rack position lets an administrator locate the affected hardware. That only works when the selected object represents the correct machine.

## The mapping chain
CIDT uses the IP address to find an inventory row, then reads scene_object_path to locate the corresponding object in Omniverse. NamedScene_v4.usd is the main scene. Cluster.usd contains cluster geometry.
## What is open on the workstation
The December 5 screenshot shows My Data Center 0.1.0 rendering `D:\DCDT\CAD_files\NamedScene_v4.usd` in RTX Real-Time mode. The Kit log shows application and renderer startup. It contains no confirmation of a running CIDT bridge, database poll or LED update. The bridge suppresses routine request logging, so silence cannot rule out activity.

Kit printed the year 2395, while CMD on the workstation reported December 5, 2026 at 22:50:33.49. The discrepancy remains unexplained; do not use those Kit timestamps to measure delays. Missing environment textures and a warning about an object under Rack_07 are separate rendering issues. Neither establishes a database failure.

A workstation check around 22:50 EST could not connect to `http://100.69.92.1:8811/command`, and `netstat` showed no listener on port 8811. PostgreSQL was listening on port 5432. The observed local database client was an idle `psql.exe` session, not Omniverse. This does not rule out intermittent clients, but it provides no evidence of a live scene connection. The application subsequently became unresponsive and was closed after a process dump was captured; see the [memory investigation](workstation.md).

## What the live inventory covers
On December 5 at 22:35 Eastern, PostgreSQL held 176 inventory rows. **106 had distinct per-node paths (60.2%).** Of those 106, 67 endpoints responded and 39 failed their most recent scrape. Another 70 inventory entries lacked a path, including 46 responding endpoints. A path in PostgreSQL still needs to resolve to the correct physical asset in the loaded scene.

The December audit compared two files at [the workstation’s last observed commit](https://github.com/VictorC55/CIDT/tree/886baad). The mapping CSV contained 180 IPs and 110 paths. All 176 inventory IPs appeared in it, with 106 mapped. The extra four mapped addresses explain the count difference. The inventory CSV itself had empty paths, so loading it alone cannot reproduce the live mappings.

## Two different live displays
The code below was inspected at commit 886baad. A Git checkout does not establish which scripts are running in Kit.

| Component | What it actually reads and changes |
| --- | --- |
| [Status daemon](https://github.com/VictorC55/CIDT/blob/886baad/mcp_files/status_daemon.py) | Every 15 seconds by default, joins inventory to current reachability and the latest alert batch. Sends per-node states for matching scene paths to the bridge. |
| [Kit bridge](https://github.com/VictorC55/CIDT/blob/886baad/mcp_files/kit_scripts/HTTPthreading.py) | Receives scene commands and updates separate power and alert LEDs. The power input is scrape reachability, not a physical power sensor. |
| [Live disk visualization](https://github.com/VictorC55/CIDT/blob/886baad/simulation_files/omniverse_simulation_live.py) | Polls disk usage every ten seconds. If any member exceeds 80% used, it flags the cluster. This can happen without a critical disk email. |
| [Historical replay](https://github.com/VictorC55/CIDT/blob/886baad/simulation_files/omniverse_simulation_history.py) | Reads stored history for replay. Verify which mode is active before measuring live delay. |

The [reconnection change](https://github.com/VictorC55/CIDT/commit/a46da9b) is on a separate branch. The observed live disk script catches errors but can keep displaying its last successful snapshot. Verify the running revision before relying on automatic reconnection.

## Where a display can mislead
The daemon does not check the age of each current row. It also takes the worst severity in the most recent stored alert batch without filtering pending alerts. A successful poll with zero alerts writes no rows, so the previous batch can still look current. Test the transition from one alert to zero and a stopped writer separately.

## Preserving operator intent
The status daemon polls every 15 seconds by default. A manual highlight could be overwritten on the next refresh. The proposed design assigns LED state to automatic updates and body color, camera position and visibility to diagnostic actions. Test a refresh during a highlight, then reset the view and verify that live status survives.

## What to verify next
Capture a database change, the daemon read and the first correct rendered frame. A 15-second poll cannot make five-minute input data more recent.

## December 6: tracing the startup path
Yahya inspected the workstation checkout at `D:\DCDT\victor_code`. Git reported commit `886baad68f890aa1a680ef86a4a2f814a94ed0fb` with no working-tree changes.

The custom Kit app lives under `C:\Users\Omniverse\Documents\kit-app-template`. Its release launcher references `apps/stc.datacenter.kit`. File comparisons found no differences between the source and built app configuration, or between the source and built `stc.datacenter_setup_extension` Python implementation. That extension configures menus, layout, rendering preferences and stage setup. It does not start a PostgreSQL reader, the command bridge or the status daemon.

The app configuration sets the Omniverse HTTP transport port to **8111**. This is separate from Victor's **8811** command bridge; a configured port does not establish a running listener.

### The documented live startup sequence
The workstation README specifies two separate steps:

1. In Composer's Script Editor, run `mcp_files/kit_scripts/HTTPthreading.py` to start the command bridge.
2. In a regular terminal, run `mcp_files/status_daemon.py` to read PostgreSQL and send LED states. The default delay between completed cycles is 15 seconds; query and request time add to the cycle duration.

This path requires no LLM. We have not established an automatic launcher for the daemon or proved that the bridge was previously started in the observed session. Opening the scene alone does not verify either component.

### The standalone script is a historical replay
`D:\DCDT\omniverse_simulation.py` is separate from Victor's live daemon. Despite its `RealTimeLogSimulator` class name, it reads `server_metrics_history` from ID 1, buffers 1,000 rows and processes one record per 0.4-second tick. It has a five-minute stop check and does not reproduce the intervals between stored timestamps. Its synchronous database and geometry work can delay the loop and interface.

The replay uses a hardcoded IP-to-cluster mapping and colors clusters based only on disk usage above 80%. It does not check reachability or freshness; missing disk values follow the same gray-color path as values below the threshold. It disables instancing and removes material bindings before setting mesh colors. Those edits may persist if the affected scene layer is saved. Inspect or test it on a copy of the scene. This code review does not establish that the script caused the freeze or was running during it. Connection credentials from the supplied script are excluded from these docs.

### The daemon dry run succeeded
Yahya ran `python status_daemon.py --dry-run` in `D:\DCDT\victor_code\mcp_files`. It completed a database query and produced **106 mapped-node states**, without contacting the bridge or changing the scene.

| Computed state | Nodes |
| --- | ---: |
| Reachable | 67 |
| Unreachable | 39 |
| Warning severity selected | 16 |
| Critical severity selected | 1 |
| No severity selected | 89 |

Reachability and severity are separate dimensions, so the two groups of counts overlap. The critical node was reachable. These are the daemon's selected states, not independently validated firing-alert counts. The code does not filter pending alerts or reject stale rows. A database path in the output still needs to resolve to the correct object in the loaded scene.

### Freshness checked at 18:46:58 EST
A follow-up query through the daemon's database helper returned:

| Reading | Timestamp |
| --- | --- |
| Database clock | December 6, 2026, 18:46:58.248698 EST |
| Latest current metrics | December 6, 2026, 23:45:02.264488 UTC |
| Latest alert capture | December 6, 2026, 23:45:02.144594 UTC |

The metrics and alert timestamps correspond to about 18:45:02 EST, roughly **1 minute 56 seconds** before the database-clock reading. That is consistent with the five-minute collection schedule. These maximum timestamps establish recent data in both tables, not freshness of every individual field or node.

Collection into PostgreSQL and the database-to-daemon read are verified at these observation times. **The daemon-to-bridge-to-scene path remains untested.** Yahya restarted the workstation on December 7, observed lower memory use and verified fresh writes to both feeds. Omniverse opened, but synchronization was not tested. Next, open a copy of the scene, start the bridge and run one daemon cycle. Check unmatched paths and actual LED changes before claiming an end-to-end live display.

## Earlier scene-control demonstrations
These screenshots supplied by Yahya show earlier experiments. They add evidence of scene interaction in those sessions, not verification of the December 6 live LED pipeline.

### A local Python scene-editing test
![Omniverse test UI reports creating and coloring World McpTestCube, with the cube visible in the stage tree](assets/omniverse-test-cube.png)

*The “MCP AI Co-Pilot Test” panel reports a successful write to `/World/McpTestCube`. The Script Editor shows a local Python UI-thread test that creates and colors the cube. Despite the panel's name, this image alone does not demonstrate an external MCP request or a database-driven update. Its capture date is not established.*

### A bridge session and highlighted hardware
![Omniverse rack close-up with orange highlighted geometry and a bridge listening message on port 8811](assets/omniverse-bridge-highlight.png)

*The Script Editor reports `[bridge] listening on 100.69.92.1:8811`, while a piece of rack geometry is highlighted. The console contains July 17, 2026 timestamps. This is historical evidence of a bridge startup message; it does not prove which action produced the highlight or that database LED synchronization was active. It is compatible with the later December observation that no bridge listener was present.*

## December 7: bridge and daemon update confirmed
Yahya opened **Developer > Script Editor** and ran the bridge. Its startup message reported listening on `100.69.92.1:8811`. Two single-cycle daemon runs from PowerShell on the workstation then returned:

```text
18:30:40 — 106 nodes -> changed 123, cleared 0, unchanged 89
18:31:08 — 106 nodes -> changed 0, cleared 0, unchanged 212
```

These counts are light updates, not 212 servers: the 106 mapped nodes have power and alert lights. The first cycle reported applying changes through the bridge; the second found all 212 lights unchanged. Neither run reported unmatched paths. This verifies that the daemon could read the database and receive successful bridge responses applying light states in that session. It does not yet verify that a particular physical server maps to the correct visible light, that all source values were fresh, or how the display behaves when updates stop. Continuing updates require the daemon loop, not repeated manual single-cycle commands.

## STC repository and workstation transition
The public documentation is [stccenter/cidt-docs](https://github.com/stccenter/cidt-docs). Runtime code now has its own private [stccenter/cidt](https://github.com/stccenter/cidt) repository, imported from the workstation's checked source revision with Victor Cao and Yahya Masri attribution. Prior credential-bearing history was not imported.

Yahya successfully cloned the private STC repository to `D:\DCDT\cidt` on the workstation. Runtime verification is still pending: the verified runs above used `D:\DCDT\victor_code`. Next, copy the existing local environment configuration and follow `WORKSTATION-MIGRATION.md` to test the STC bridge and daemon. Keep the old checkout for rollback until the STC bridge and daemon pass the same checks. This does not move the CAD scene or change Kit startup automatically.
