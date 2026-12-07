# Architecture
R002U10 (`10.192.20.22`, or .22) initiates the [collection jobs](pipeline.md) and the [nightly backup](backup.md). It writes observations to [Zifu’s Windows workstation](workstation.md) and pulls a database copy back each night.

**Machines** → Prometheus → Python collectors → PostgreSQL → Omniverse

## What runs where
| Location | Responsibilities |
| --- | --- |
| Monitored machines | Export operating system measurements |
| R002U10 (.22) | `prometheus-test.service` on 9090, Alertmanager on 9093, Node Exporter on 9100, both Python writers and backup storage |
| `DESKTOP-RBVO7LD` in Research Hall 255B | 64 GB RAM, 2 TB Extreme SSD volume (F:), PostgreSQL 18.4 at `129.174.112.149:5432`, Omniverse and STC checkout at `D:\DCDT\cidt` (migration in progress; original at `D:\DCDT\victor_code`) |
| Scene integration | Map inventory identities to USD objects and update their appearance |

## How we verified the direction
A search on the workstation found several database readers. The scheduled writer appeared in root's cron table on the monitoring server. Its code queried local Prometheus and opened PostgreSQL on the workstation. A read-only database session confirmed both connection addresses. A full backup and restore tested the return data path.

## Failure boundaries
The collector can run without an interactive remote desktop session. The workstation still has to accept database connections. If it stops, Prometheus can retain local samples while PostgreSQL and the scene fall behind. No automatic replay currently closes that gap.

A total loss of the monitoring host also disables its own alerts. An independent observer remains an open requirement.
