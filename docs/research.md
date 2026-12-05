# MCP, logs and forecasting
These research tracks share infrastructure data. Their experiments answer different questions, so their results should stay separate from the awareness study.

## Assistant and spatial actions
The documented MCP server exposes inventory lookup, measurements, historical queries and scene controls. A bridge carries visualization requests to Omniverse. One example is to resolve a machine, retrieve its latest observations, focus its scene object, and clear a diagnostic highlight.

The project handoff reports 80 tasks across four models, with 81.25% aggregate task success. Fifty database checks matched their reference queries. Those checks test retrieval against the database. They cannot tell whether the physical asset matched the database.

## Historical evidence
The log classification study reports 46,774 production log examples and 95.64% accuracy for Qwen3-4B with retrieval. Recheck the dataset split and experiment version before publication. The documented tool inventory also varies by revision, with 19 in the publication and 21 in a later source review.

## Predictive prototypes
The forecast prototype uses a trailing 14-day window, at least seven daily observations and a seven-day default horizon. The anomaly baseline uses 28 days and a three-standard-deviation threshold. Reconcile the archived forecast error and anomaly counts with the publication before reusing those numbers. Evaluate data gaps separately from model error.
