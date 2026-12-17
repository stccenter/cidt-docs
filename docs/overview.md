# Computing Infrastructure Digital Twin
CIDT connects the machines managed by George Mason University's NSF Spatiotemporal Innovation Center to a 3D model of the data center. Our first research question is simple. **When a machine changes state, how soon can an operator see the right change on the right object?**

![Seven racks rendered from the CIDT USD scene in a dark studio](assets/cad-scene-studio.png)

*The actual seven-rack USD assembly, rendered with a neutral studio material and simplified fine detail. This illustration shows the model structure; live status appears in the [workstation scene checks](scene.md).*

## From a machine to its twin
**R002U10 (`10.192.20.22`, or .22) runs Prometheus and both [collection jobs](pipeline.md).** Every five minutes those jobs send observations to PostgreSQL on [Zifu’s Windows workstation](workstation.md) in Research Hall 255B. This 64 GB PC runs NVIDIA Omniverse and stores PostgreSQL data on the 2 TB F: volume.

**Machines** → Prometheus → Python collectors → PostgreSQL → Omniverse

A response from a metrics endpoint tells us the endpoint is reachable. A row in a database tells us a collector saved an observation. To establish what an operator saw, we still need a timestamped observation of the scene.

## Where to start
- [Try the local CIDT-Agent workflow](cidt-agent.md) for the December 17 conversational proof of concept and its primary-only coverage.
- [Explore CIDT research](publications.md) by Yahya Masri, Emily Ma, Victor Cao and their collaborators.
- [Read about the 18-day gap](gap.md) to see how the twin can lose sight of the entire inventory.
- [Review the proposed study](study.md) for the next experiment and its limits.

## What we know
These are dated observations from December 5–12, 2026. This documentation does not poll the live system.

| Layer | Evidence | Open question |
| --- | --- | --- |
| Collection | [113 of 176 addresses responded](telemetry.md#when-did-reachability-change) at least once through December 12 | Which silent machines should be online? |
| Storage | Five consecutive batches held 176 distinct IPs each | Are all individual fields fresh? |
| Recovery | Manual restore verified and first scheduled archive created | Can the application reconnect after restore? |
| Visualization | [106 mapped nodes; one node checked against database and materials; watchdog expiry and recovery observed](scene.md) | Isolated expired-input and MCP reset tests passed December 8. Physical identity and transition latency remain open. |
