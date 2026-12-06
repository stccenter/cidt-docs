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
