# Origins and scope
The STC team at George Mason University developed CIDT as part of DT-RICH. The work connects three views of a data center that have historically been hard to reconcile. Administrators see network endpoints, operators know where the hardware sits, and researchers need time-stamped evidence of how the system behaves.

## How the project evolved
The early work collected machine metrics and explored severity classification on production logs. A parallel effort modeled the physical infrastructure in Omniverse. The inventory linked telemetry to objects in that scene. A later MCP layer let an assistant retrieve observations and request diagnostic views.

The historical handoff associates CIDT with DT-RICH-26-2 and research supervisor Dr. Chaowei Yang. The handoff describes a broader infrastructure of roughly 600 nodes. The audited monitoring inventory has 176 targets. Every paper result should state which population it covers.

## Research priorities
1. **Awareness.** Establish identity, freshness, state and uncertainty at each step from a machine to the scene.
2. **Prediction.** Evaluate whether historical behavior provides useful advance warning. Existing prototypes need baselines.
3. **Simulation.** Test hypothetical changes against observed outcomes. Historical replay alone cannot validate a hypothetical intervention.

The first paper focuses on awareness. The [research modules](research.md) support that work. Prediction, simulation and autonomous administration remain separate claims.
