# Architecture

The primary monitoring server opens both database connections. It writes observations to the Windows workstation and reads them back each night for a backup. The secondary Prometheus server supplies a separate collection path.

![CIDT data flow from the data center through Prometheus, collection, PostgreSQL and the application](assets/cidt-pipeline.svg)

## What runs where

| Location | Work |
| --- | --- |
| Monitored machines | Export operating system measurements |
| Primary Prometheus | Run Prometheus, Alertmanager, Node Exporter, the metrics and alert jobs, and nightly backups |
| Secondary Prometheus | Poll approved endpoints every five minutes and track each poll independently |
| [Windows workstation](workstation.md) | Run PostgreSQL, Omniverse and the local model |

## Who reads which data?

| Reader | Coverage |
| --- | --- |
| Original metrics and alerts | 176 primary addresses |
| [Expanded view](database.md) | 176 primary and 80 additional secondary addresses |
| [Scene](scene.md) | 106 mapped nodes from the primary inventory |
| [CIDT-Agent](cidt-agent.md) | Six read-only tools on primary data |
| [CIDT-Bench](cidt-bench.md) | The same six interfaces on a frozen copy of evidence from both sources |

For a confirmed overlap the primary reading takes precedence, even when its scrape fails. The [secondary writer](telemetry-preservation.md) keeps the source and time of each observation.

## Grafana reporting

Grafana queries `grafana_reporting.infrastructure_current` in PostgreSQL. The view presents 256 distinct registered addresses after deduplication and primary precedence. Both Prometheus sources remain available for higher-resolution diagnostics. Grafana complements the scene and agent interfaces.

See [infrastructure monitoring](grafana.md) for the dashboard and [database](database.md) for connection security.

## How we checked

We traced the scheduled jobs, checked the database connections in a read-only session and [restored a backup](backup.md) in isolation. On December 17 we checked the expanded view with a single write and then observed the first scheduled batch.

## Where data can stop

Closing Remote Desktop leaves the collectors running. If PostgreSQL stops accepting writes, Prometheus can keep samples while the database and display fall behind. We have yet to verify automatic replay across a gap.

An independent observer can detect a failure that disables the collector’s own checks. To verify notifications, follow a [firing alert](alerts.md) through to the recipient’s inbox.
