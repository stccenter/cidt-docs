# Computing Infrastructure Digital Twin

CIDT is the **Computing Infrastructure Digital Twin** at George Mason University’s NSF Spatiotemporal Innovation Center. It provides the telemetry, historical archive and mapped 3D environment for several research directions. **[CIDT-Agent](cidt-agent.md)** is the local reference harness; **[CIDT-Bench](cidt-bench.md)** is the current research priority: *Can AI Agents Be System Administrators?*

![Seven racks rendered from the CIDT USD scene in a dark studio](assets/cad-scene-studio.png)

*The actual seven-rack USD assembly, rendered with a neutral studio material and simplified fine detail. This illustration shows the model structure; live status appears in the [workstation scene checks](scene.md).*

## From a machine to its twin

**Machines** → Prometheus → collection jobs → PostgreSQL → Omniverse

The expanded production database covers **176 primary and 80 additional secondary addresses**. That is **256 distinct monitored addresses**, not 256 verified machines. Independent Prometheus collection paths preserve source and timing. The original operational readers and the existing **106 mapped scene nodes** were not expanded by this deployment. [Architecture](architecture.md) explains which paths read which data.

## Where to start

- [CIDT-Bench](cidt-bench.md): frozen replay, independent grading and the next research questions.
- [CIDT-Agent](cidt-agent.md): the frozen local reference harness and earlier conversational prototype.
- [Broader research](publications.md): awareness, prediction and simulation, including the separate [scene-latency study](study.md).
- [Collection-gap record](gap.md): why available upstream samples do not prove the archive received them.

## What we know
These are dated observations from December 5–12, 2026. This documentation does not poll the live system.

| Layer | Evidence | Open question |
| --- | --- | --- |
| Collection | [113 of 176 addresses responded](telemetry.md#when-did-reachability-change) at least once through December 12 | Which silent machines should be online? |
| Storage | Five consecutive batches held 176 distinct IPs each | Are all individual fields fresh? |
| Recovery | Manual restore verified and first scheduled archive created | Can the application reconnect after restore? |
| Visualization | [106 mapped nodes; one node checked against database and materials; watchdog expiry and recovery observed](scene.md) | Isolated expired-input and MCP reset tests passed December 8. Physical identity and transition latency remain open. |
