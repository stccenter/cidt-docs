# Architecture
R002U10 (`10.192.20.22`, or .22) initiates the [collection jobs](pipeline.md) and the [nightly backup](backup.md). It writes observations to [Zifu’s Windows workstation](workstation.md) and pulls a database copy back each night.

**Machines** → Prometheus → Python collectors → PostgreSQL → Omniverse

## What runs where
| Location | Responsibilities |
| --- | --- |
| Monitored machines | Export operating system measurements |
| R002U10 (.22) | `prometheus-test.service` on 9090, Alertmanager on 9093, Node Exporter on 9100, both Python writers and backup storage |
| `DESKTOP-RBVO7LD` in Research Hall 255B | 64 GB RAM, 2 TB Extreme SSD volume (F:), PostgreSQL 18.4 at `129.174.112.149:5432`, Omniverse and STC checkout at `D:\DCDT\cidt` (active bridge and daemon verified December 7; original retained at `D:\DCDT\victor_code`) |
| Scene integration | Map inventory identities to USD objects and update their appearance |

## How we verified the direction
A search on the workstation found several database readers. The scheduled writer appeared in root's cron table on the monitoring server. Its code queried local Prometheus and opened PostgreSQL on the workstation. A read-only database session confirmed both connection addresses. A full backup and restore tested the return data path.

## Local conversational path

[CIDT-Agent](cidt-agent.md) is a separate, local-only interface. Open WebUI orchestrates Ollama inference and tool calls through a local gateway to a limited set of telemetry functions. The current tools query the primary dataset; the independent [expanded secondary writer](telemetry-preservation.md#secondary-history-and-continuous-collection) does not change what the agent sees.

## Failure boundaries
The collector can run without an interactive remote desktop session. The workstation still has to accept database connections. If it stops, Prometheus can retain local samples while PostgreSQL and the scene fall behind. No automatic replay currently closes that gap.

A total loss of the monitoring host also disables its own alerts. An independent observer remains an open requirement.

## Current operating picture

The live path is **exporters → Prometheus on .22 → two five-minute collectors → PostgreSQL on Windows → status daemon → Kit bridge → mapped LED meshes**. The daemon polls every 15 seconds after each completed cycle. Its updates cannot make the five-minute input more recent. The bridge and daemon currently require manual startup.

MCP is a separate interface for assistant queries and scene actions. It is not required for automatic LED updates. Historical replay, forecasting and log-classification experiments are separate research paths; they should not be treated as continuously running production services without deployment evidence.

The deployed collector scripts on .22, the CAD assets and the custom Kit application have separate locations; cloning the runtime repository alone has not been shown to recreate the whole installation.

## What the handoff still needs

| Gap | What would close it |
| --- | --- |
| Reproducible deployment | Record the source revision and deployment procedure for the .22 collectors, Kit app, CAD assets and MCP client/server, including dependencies and configuration variable names. Keep credentials out of tracked files. |
| Asset identity and coverage | Reconcile the roughly 600-machine facility, 176 monitored targets and 106 mapped nodes; verify rack position and physical identity with an asset owner. |
| Empty alert batches | The explicit-batch schema and collector patch are installed and isolated PostgreSQL tests passed. The updated workstation reader ran successfully; no empty production poll was forced. |
| Source-age failure | Expired input was tested in isolation on December 8; the lights changed and the original scene restored. A real upstream outage and full transition latency remain unmeasured. |
| Timing and correctness | Capture physical event, scrape, database visibility and first correct rendered frame using synchronized clocks, as specified in the study plan. |
| Recovery and ownership | Name maintainers and escalation contacts; rehearse startup after reboot and application access after a restore, and verify alert-email receipt. |
| Assistant deployment | Identify the currently used model, client, MCP server command, tool version and permissions. Historical benchmark results do not establish today's active setup. |

Controlled expired-input and reversible MCP scene tests passed on December 8. The project can now plan complete transition measurements and a model-driven evaluation.
