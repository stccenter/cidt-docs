# CIDT-Agent

CIDT-Agent lets a local model check the fleet, look up a machine and follow a metric over time. We froze version 0.2 as a reference for [CIDT-Bench](cidt-bench.md). The agent can read the primary feed. It cannot operate the collectors or change the scene.

## Database access

Ollama runs the model. The agent sends each request through a gateway that exposes six tools. Only the gateway needs database access.

| Question | Tools |
| --- | --- |
| What needs attention? | `get_fleet_health`, `get_active_alerts` |
| Which machine is it? | `resolve_node`, `get_node_live_telemetry` |
| When did it change? | `get_metric_trend`, `get_fleet_metric_trend` |

On December 17 the operator checked the dedicated role and its read-only transactions. The audit found no writable objects or paths to a privileged role within that scope.

## Tool counts

The catalog changed between experiments.

| Tool lineage | Count |
| --- | ---: |
| Published ASSIP experiment | 19 |
| Earlier runtime revision | 21 |
| Later MCP server | 23 |
| Restricted reference harness | 6 |

## Versions

| Revision | Generation limit | Context estimate |
| --- | ---: | --- |
| v0.1 `ee887c657747e0f9471ab18d09796877eeeced66` | 1,024 tokens | Byte count before the call |
| v0.2 `de99e53d133f6fbc1b4d23ade91da8832f9a9655` | 2,048 tokens by default | Provider estimate |

Both use an 8,192-token context. When space runs short, v0.2 compresses evidence reversibly and allows one bounded attempt to finish without tools if it fits. It saves partial answers and records estimates, receipts and the reason for stopping in private traces. Token counts remain estimates.

### Workstation results

On December 17 we confirmed the full context and 100% GPU offloading on the workstation. We ran six exploratory investigations per revision.

| Measure | v0.1 | v0.2 |
| --- | ---: | ---: |
| Apparently complete answers | 4/6 | 6/6 |
| Tool calls | 17 | 9 |
| Recorded model time | 76.390 s | 72.813 s |
| Recorded tool time | 3.327 s | 2.359 s |
| Sum of recorded model and tool events | 79.717 s | 75.172 s |

The sums exclude uninstrumented runtime; two v0.1 runs stopped early. They are not wall-clock performance or a controlled speed comparison. v0.2 produced contradictory alert values in one answer and inferred independent node-state tracking without evidence in another. Reasoning accuracy was not independently graded. We have yet to test the model and scene together under sustained load.

## Open WebUI

On December 17 the Qwen3.5-4B prototype called a fleet-health tool using Ollama and the restricted gateway. Open WebUI orchestrated the conversation, model and tool calls. Its configured 16K context was a preset, not a verified effective baseline context.
