# MCP, logs and forecasting
These research tracks share infrastructure data. Their experiments answer different questions, so their results should stay separate from the proposed awareness study.

See [Research](publications.md) for the log benchmark, three project abstracts and model-level results from Victor Cao’s poster.

## Assistant and spatial actions
The MCP server exposes inventory lookup, measurements, historical queries and scene controls. A bridge carries visualization requests to Omniverse. One example is to resolve a machine, retrieve its latest observations, focus its scene object, and clear a diagnostic highlight.

Across 80 attempts on 20 tasks, four models achieved an overall success rate of 81.25%. Fifty database checks matched their reference queries. Those checks test retrieval against the database. They cannot tell whether the physical asset matched the database.

## An assistant querying fleet history
![Qwen3.5-9B calls get_fleet_metric_trend and produces a CPU usage summary](assets/qwen-fleet-summary.png)

*Qwen3.5-9B uses `get_fleet_metric_trend` to summarize June 7–July 7, 2026. The displayed utilization, uptime and coverage claims have not been independently verified.*

## Historical evidence
The log classification study reports 46,774 production log examples and 95.64% accuracy for Qwen3-4B with retrieval. Recheck the dataset split and experiment version before publication. The publication lists 19 tools. The September 2026 code includes 21.

## Predictive prototypes
The forecast prototype uses a trailing 14-day window, at least seven daily observations and a seven-day default horizon. The anomaly baseline uses 28 days and a three-standard-deviation threshold. Reconcile the archived forecast error and anomaly counts with the publication before reusing those numbers. Evaluate data gaps separately from model error.

## Model hosting and what we can test independently

Yahya and Sahil report that Victor hosted the local model in LM Studio on his MacBook and used Tailscale to reach Zifu's workstation. The repository documents the corresponding separation: the MCP client launches `mcp_files/server.py` over stdio; that server accesses PostgreSQL and the Kit HTTP bridge. Tailscale supplies network reachability between machines. The exact former MacBook client configuration has not been recovered.

On December 7, a model-independent MCP client started the actual stdio server from runtime `ee2f886`, initialized a session and discovered **23 tools**. `resolve_node`, `get_active_alerts` and `get_fleet_health` completed successfully against live PostgreSQL through an SSH tunnel via .22, with read-only transactions enforced. Direct access from the current VPN address was denied by PostgreSQL's host rules; no access rules were changed. The Kit bridge at the Tailscale address was unreachable from this test machine, so spatial tool execution was not tested.

This verifies MCP transport and selected database tools without a model. It does not test an LLM's tool choices or interpretation. The repository contains an OpenRouter agent as an alternative client, but no model API was called. To reproduce the database-tool check from a machine with configured database access:

```powershell
cd D:\DCDT\cidt
python testing_files/mcp_readonly_smoke.py 10.192.20.106
```

Keep the normal daemon running. This check does not edit the scene or database.

### Database tools verified on Zifu's workstation

Yahya ran the same smoke test locally after updating to `ee2f886`:

```powershell
cd D:\DCDT\cidt
python testing_files/mcp_readonly_smoke.py 10.192.20.106
```

```text
PASS initialize/list_tools: 23 tools
PASS get_fleet_health
PASS get_active_alerts
PASS resolve_node
```

This verifies the actual MCP stdio server and three database tools on the workstation. No model or scene mutation was involved.
