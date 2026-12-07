# MCP, logs and forecasting
These research tracks share infrastructure data. Their experiments answer different questions, so their results should stay separate from the proposed awareness study.

See [Research](publications.md) for the log benchmark, three project abstracts and model-level results from Victor Cao’s poster.

## Assistant and spatial actions
The MCP server exposes inventory lookup, measurements, historical queries and scene controls. A bridge carries visualization requests to Omniverse. One example is to resolve a machine, retrieve its latest observations, focus its scene object, and clear a diagnostic highlight.

Across 80 tasks, four models achieved an overall success rate of 81.25%. Fifty database checks matched their reference queries. Those checks test retrieval against the database. They cannot tell whether the physical asset matched the database.

## An assistant querying fleet history
![Qwen3.5-9B calls get_fleet_metric_trend and produces a CPU usage summary](assets/qwen-fleet-summary.png)

*Example assistant interaction supplied by Yahya. Qwen3.5-9B calls `get_fleet_metric_trend` and describes June 7–July 7, 2026. The response makes claims about utilization, uptime and 11 reporting nodes. Those are model-generated claims shown for interface context; the screenshot does not independently verify the underlying query or coverage. They should not be treated as current fleet measurements.*

## Historical evidence
The log classification study reports 46,774 production log examples and 95.64% accuracy for Qwen3-4B with retrieval. Recheck the dataset split and experiment version before publication. The publication lists 19 tools. The September 2026 code includes 21.

## Predictive prototypes
The forecast prototype uses a trailing 14-day window, at least seven daily observations and a seven-day default horizon. The anomaly baseline uses 28 days and a three-standard-deviation threshold. Reconcile the archived forecast error and anomaly counts with the publication before reusing those numbers. Evaluate data gaps separately from model error.
