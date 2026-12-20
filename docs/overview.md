# Computing Infrastructure Digital Twin

When a server stops responding, which rack should we check? CIDT connects measurements from George Mason University’s NSF Spatiotemporal Innovation Center to a 3D model of its data center.

![Seven racks rendered from the CIDT USD scene in a dark studio](assets/cad-scene-studio.webp)

*The seven racks in the USD model. This rendering uses simplified geometry and a neutral material. The [live scene](scene.md) uses lights to show reachability and alerts.*

## How a reading reaches the rack

**Machines** → Prometheus → collection jobs → PostgreSQL → Omniverse

Prometheus asks each endpoint for measurements. Every five minutes, the collectors save observations in PostgreSQL. The display looks up each machine’s rack position and updates its lights. The [batch timestamp](database.md) tells us when the collector recorded the reading. The light can change later.

## What we can see

The expanded database view covers **256 distinct addresses**. The [scene](scene.md) has **106 mapped nodes** from the original inventory. An address can change hands, so we check the mapping before identifying a physical machine.

These pages describe checks through December 17, 2026. For a suspected outage, [follow a batch](pipeline.md) from the scrape to the database. In September, the collector ran for [18 days without saving a row](gap.md).

## Research

[CIDT-Agent](cidt-agent.md) lets a local model investigate the primary feed. [CIDT-Bench](cidt-bench.md) asks how well agents diagnose problems when evidence is incomplete. A separate [timing study](study.md) asks how long a change takes to appear on screen.

## Infrastructure monitoring

[Grafana](grafana.md) reads the unified PostgreSQL reporting view. The scene and research interfaces retain their own scopes.
