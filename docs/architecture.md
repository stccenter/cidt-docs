# Architecture

CIDT separates the collectors, stored observations, research agents and 3D display. A backup travels in the opposite direction from the live writes.

**Machines** → Prometheus → collection jobs → PostgreSQL → Omniverse

## What runs where
| Layer | Responsibilities |
| --- | --- |
| Monitored endpoints | Export operating system observations; a scrape describes reachability from a collector. |
| Primary Prometheus path | Independent collection; existing metrics and alert writers each commit on a five-minute schedule. |
| Secondary Prometheus path | Independent collection; an additive writer records approved secondary observations every five minutes without changing primary writes. |
| PostgreSQL workstation | Stores original tables and separate secondary current/history, address registry and poll state. An expanded read-only view joins the two inventories. |
| Omniverse Scene | Original reader and mapping chain; 106 mapped nodes, not the full database address scope. |

## How we verified the direction
Scheduled-writer review, read-only database checks and an isolated restore established the original data flow. A December 17 canary and first automatic batch verified the expanded path; [longer checks remain pending](telemetry-preservation.md#secondary-history-and-continuous-collection).

## Local conversational path
The current [CIDT-Agent reference](cidt-agent.md) runs locally through Ollama and a restricted gateway to six primary-only read tools. The earlier Open WebUI prototype was another orchestrator for local model and tool calls. [CIDT-Bench](cidt-bench.md) is different: its six offline tools read a frozen two-source dataset, not the production database.

## Failure boundaries
Collector schedules do not depend on interactive remote desktop. If the workstation cannot accept database writes, the independent sources can still retain samples while the archive and display fall behind. No automatic replay has been verified across that gap. Collector self-monitoring does not replace an independent observer, and an alert rule is not proof of email delivery.

## Current operating picture
**256 monitored addresses** in the expanded view: 176 primary plus 80 additional secondary. Primary wins confirmed overlaps even when the primary scrape fails. Keep source, observation time, evidence-availability time and state distinct. Inventory addresses do not prove physical identity. The original readers, alert workflows and scene mappings were not migrated.

## What the handoff still needs
Complete the secondary writer observation and backup coverage checks, verify alert inbox delivery and transport encryption, and validate asset identity and full scene transition timing. Private operator documentation should record deployment procedures, access paths, dependencies, rollback and owners. Public pages describe roles and findings, not live access instructions.
