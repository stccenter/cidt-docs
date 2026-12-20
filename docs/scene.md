# Omniverse

To find a machine, CIDT follows an inventory entry to a rack in the 3D scene. The lights show what the primary collector observed. Adding secondary addresses to the database left the 106 mapped nodes unchanged.

## Rack geometry

![Detail of the rack geometry rendered from the supplied USD assembly](assets/cad-rack-detail.png)

*Rack geometry from the December 8 asset handoff. Original placement is preserved; small geometry is simplified and a neutral material replaces the workstation materials for this documentation render. Colors here do not encode telemetry.*

## Asset mapping

CIDT uses the IP address to find an inventory row, then reads scene_object_path to locate the corresponding object in Omniverse. NamedScene_v4.usd is the main scene. Cluster.usd contains cluster geometry.

## Coverage

On December 5 at 22:35 Eastern, PostgreSQL held 176 inventory rows. **106 had distinct per-node paths (60.2%).** Of those 106, 67 endpoints responded and 39 failed their most recent scrape. Another 70 inventory entries lacked a path, including 46 responding endpoints. A path in PostgreSQL still needs to resolve to the correct physical asset in the loaded scene.

The December audit compared two files at [the original workstation revision](https://github.com/VictorC55/CIDT/tree/886baad). The mapping CSV contained 180 IPs and 110 paths. All 176 inventory IPs appeared in it, with 106 mapped. The extra four mapped addresses explain the count difference. The inventory CSV itself had empty paths, so loading it alone cannot reproduce the live mappings.

## Display modes

The components below were inspected at commit 886baad.

| Component | What it actually reads and changes |
| --- | --- |
| [Status daemon](https://github.com/VictorC55/CIDT/blob/886baad/mcp_files/status_daemon.py) | Every 15 seconds by default, joins inventory to current reachability and the latest alert batch. Sends per-node states for matching scene paths to the bridge. |
| [Kit bridge](https://github.com/VictorC55/CIDT/blob/886baad/mcp_files/kit_scripts/HTTPthreading.py) | Receives scene commands and updates separate power and alert LEDs. The power input is scrape reachability, not a physical power sensor. |
| [Live disk visualization](https://github.com/VictorC55/CIDT/blob/886baad/simulation_files/omniverse_simulation_live.py) | Polls disk usage every ten seconds. If any member exceeds 80% used, it flags the cluster. This can happen without a critical disk email. |
| [Historical replay](https://github.com/VictorC55/CIDT/blob/886baad/simulation_files/omniverse_simulation_history.py) | Reads stored history for replay. Verify which mode is active before measuring live delay. |

The [reconnection change](https://github.com/VictorC55/CIDT/commit/a46da9b) is on a separate branch. The observed live disk script catches errors but can keep displaying its last successful snapshot. Verify the running revision before relying on automatic reconnection.

## Stale readings

At `886baad` the daemon included pending alerts and ignored row age. Revision `897956b` filtered for firing alerts and added two checks. A missing reading or one older than 15 minutes turns the affected channel violet. After 60 seconds without an update, the bridge marks the last known nodes violet. The [watchdog test](scene-tests.md#dec-7-watchdog) shows recovery. Later, `ee2f886` taught the reader to clear alerts on a [successful empty poll](pipeline.md#empty-alert-batches).

## Manual highlights

The status daemon polls every 15 seconds by default. A manual highlight could be overwritten on the next refresh. The proposed design assigns LED state to automatic updates and body color, camera position and visibility to diagnostic actions. Test a refresh during a highlight, then reset the view and verify that live status survives.

## Timing

Capture a database change, the daemon read and the first correct rendered frame. A 15-second poll cannot make five-minute input data more recent.

See the [scene tests](scene-tests.md) for the startup sequence, bridge responses and expiry checks.
