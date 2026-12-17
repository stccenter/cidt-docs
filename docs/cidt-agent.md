# CIDT-Agent: reference harness and local prototype

A December 17, 2026 workstation test demonstrated a local chat interface that selected a fleet-health tool and returned a summary. This was an experimental proof of concept, not a public service or a formal benchmark.

## Architecture

```text
Operator
   |
   v
Open WebUI
   |                         |
   v                         v
Local Ollama inference       Local tool gateway
                             |
                             v
                             Restricted telemetry adapter
                             |
                             v
                             Existing CIDT readers
```

Open WebUI orchestrates both inference and tool execution. When the model requests a tool, the interface calls the local gateway and passes the returned evidence back to the model. The model does not connect to the database directly. The gateway exposes a limited set of telemetry tools and does not provide scene control.

## Scope and verification

The walkthrough used Qwen3.5-4B on the workstation. It confirmed that the chat interface could complete a tool call and produce a fleet-health summary. The existing CIDT readers and scene integrations were left unchanged. Local inference and gateway software run in separate environments. Authorized operators should follow the internal runbook for startup and access checks; the service is not exposed publicly.

The prototype reads the original primary dataset. The [secondary ingestion writer](telemetry-preservation.md#secondary-history-and-continuous-collection) is independent, and the agent has not been switched to the combined dataset.

## What the test did not establish

The model sometimes confused scrape failure with a confirmed outage or reported inferred units as fact. It needed clearer distinctions between collection time and measurement freshness, between high utilization and an actual problem, and between primary-source coverage and the full CIDT inventory. These were qualitative observations from one interaction. The effective extended context and simultaneous GPU use with Omniverse still need testing. Gateway tool restrictions alone do not establish database-level isolation.


## Independent reference harness

**v0.1, workstation verification.** The project team reported a successful local run through an independent read-only harness, separate from Open WebUI. The subsequent exploratory investigations surfaced two distinct issues: an answer cut off by the generation limit was marked complete, and a later request was blocked by the harness's preflight budget check. The latter did not establish that the model itself ran out of context. Execution and answer correctness are separate.

**v0.2, offline verification.** A separate research branch checks output termination, reserves space for the answer, and can make one bounded final attempt without additional tool calls. It also tests a compact representation that retains evidence. These checks used simulated model responses. The revision has not been verified on the workstation and does not establish improved reasoning accuracy. Neither version changes the production telemetry pipeline.
