# Architecture

Two Prometheus collectors monitor overlapping inventories. Independent five-minute collection jobs write observations to PostgreSQL. The reporting layer reconciles confirmed overlaps with primary-source precedence.

![CIDT data flow](assets/cidt-pipeline.svg)

The scene reads the original mapping. The agent gateway reads primary data, while benchmark replay uses frozen evidence. The diagram groups these interfaces by role.

## Data paths

| Component | Role |
| --- | --- |
| Primary Prometheus | 176 registered addresses |
| Secondary Prometheus | 80 additional addresses in the expanded inventory |
| PostgreSQL | Stores current observations and history, with a unified inventory of 256 distinct addresses |
| Grafana | Queries the dedicated reporting view for the infrastructure overview |
| Omniverse | Displays the original mapped scene nodes |
| CIDT-Agent | Investigates primary telemetry through restricted read tools |
| CIDT-Bench | Evaluates agents against frozen evidence |

The inventory deduplicates confirmed overlaps. An address does not establish a unique physical machine or a successful scrape. Both direct Prometheus sources remain available for higher-resolution diagnostics. The reporting view is `grafana_reporting.infrastructure_current`.

## Failure boundaries

Prometheus can continue collecting while PostgreSQL is unavailable. Grafana and the scene can then show stale data. Direct source checks and stored timestamps help locate the break. Automatic replay across a gap remains unverified.

See [collection jobs](pipeline.md), [database](database.md) and [Grafana](grafana.md).
