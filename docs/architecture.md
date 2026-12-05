# Architecture
The monitoring server initiates both database connections. It sends observations to a Windows workstation and later reads the database back for a nightly backup.

**Machines** → Prometheus → Python collectors → PostgreSQL → Omniverse

## What runs where
| Location | Responsibilities |
| --- | --- |
| Monitored machines | Export operating system measurements |
| Monitoring server | Prometheus, Alertmanager, Node Exporter, scheduled Python jobs, backup storage |
| Windows workstation | PostgreSQL 18.4, Omniverse and the project checkout |
| Scene integration | Map inventory identities to USD objects and update their appearance |

## How we verified the direction
A search on the workstation found several database readers. The scheduled writer appeared in root's cron table on the monitoring server. Its code queried local Prometheus and opened PostgreSQL on the workstation. A read-only database session confirmed both connection addresses. A full backup and restore tested the return data path.

## Failure boundaries
The collector can run without an interactive remote desktop session. The workstation still has to accept database connections. If it stops, Prometheus can retain local samples while PostgreSQL and the scene fall behind. No automatic replay currently closes that gap.

A total loss of the monitoring host also disables its own alerts. An independent observer remains an open requirement.
