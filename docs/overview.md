# Computing Infrastructure Digital Twin

CIDT connects infrastructure measurements to a digital representation of the data center at George Mason University’s NSF Spatiotemporal Innovation Center.

![Seven racks in the CIDT USD model](assets/cad-scene-studio.webp)

The rendering uses simplified geometry and neutral materials. The [Omniverse scene](scene.md) displays mapped operational states.

## How data flows

[Architecture](architecture.md) explains how two Prometheus sources feed PostgreSQL. [Grafana](grafana.md) reads a unified reporting view for operational monitoring. The digital twin and research agents use their own interfaces and scopes.

## Explore

- [Telemetry](telemetry.md) explains reachability and evidence freshness.
- [Infrastructure monitoring](grafana.md) describes the dashboard and its snapshot.
- [CIDT-Bench](cidt-bench.md) and [Grafana research](grafana-research.md) cover agent evaluation.
