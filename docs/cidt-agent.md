# CIDT-Agent: independent reference harness

CIDT-Agent v0.2 is the current frozen reference harness for infrastructure investigations. It is a local research implementation, not a production automation service. It is distinct from [CIDT-Bench](cidt-bench.md), which evaluates agents against frozen evidence.

## Architecture
The independent harness orchestrates a local Ollama model and a restricted telemetry gateway. The model does not connect to PostgreSQL directly. The operator's completed December 17 permissions audit reported a dedicated read-only role, read-only transactions and no discovered writable objects or privileged role transitions in scope. The original geographic scene control and collectors are not part of this gateway.

## Scope and verification
The six allowed tools are `get_fleet_health`, `get_active_alerts`, `resolve_node`, `get_node_live_telemetry`, `get_metric_trend` and `get_fleet_metric_trend`. They read the original primary-only telemetry, not the new production-wide view. The frozen offline benchmark reuses their interfaces against a separate two-source dataset.

| Tool lineage | Count |
| --- | ---: |
| Published ASSIP experiment | 19 |
| Earlier runtime revision | 21 |
| Later MCP server | 23 |
| Restricted reference harness | 6 |

## What the test did not establish
Successful tool calls do not prove correct diagnosis, complete permission isolation outside the audited role, or simultaneous model and scene capacity under load. A failed scrape does not establish a machine outage.

## Independent reference harness
Frozen **v0.1**: `ee887c657747e0f9471ab18d09796877eeeced66`. Frozen **v0.2**: `de99e53d133f6fbc1b4d23ade91da8832f9a9655`. v0.1 used a 1,024-token generation cap and a preflight byte estimate. v0.2 defaults to 2,048 generation tokens at the same 8,192 context, uses provider-informed estimates, preserves evidence through reversible compression, and allows one bounded tool-free recovery attempt when it fits. It preserves partial answers and records estimates, receipts and termination in private structured traces. The estimate is not exact tokenization.

### v0.2 workstation verification
The project team verified an effective **8,192-token** context and **100% GPU offloading** locally. In six exploratory investigations per revision:

| Measure | v0.1 | v0.2 |
| --- | ---: | ---: |
| Apparently complete answers | 4/6 | 6/6 |
| Tool calls | 17 | 9 |
| Recorded model time | 76.390 s | 72.813 s |
| Recorded tool time | 3.327 s | 2.359 s |
| Sum of recorded model and tool events | 79.717 s | 75.172 s |

The sums exclude uninstrumented runtime; two v0.1 runs stopped early. They are not wall-clock performance or a controlled speed comparison. v0.2 produced contradictory alert values in one answer and inferred independent node-state tracking without evidence in another. Reasoning accuracy was not independently graded. These investigations are not results from CIDT-Bench.

## Earlier Open WebUI prototype
On December 17 the local conversational prototype called a fleet-health tool using Ollama and the restricted gateway. Open WebUI orchestrated the conversation, model and tool calls. Its configured 16K context was a preset, not a verified effective baseline context. Keep the prototype results separate from the independent reference-harness runs.
