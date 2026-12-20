# Project history

The STC team at George Mason University developed CIDT as part of DT-RICH. The work connects three views of a data center that have historically been hard to reconcile. Administrators see network endpoints, operators know where the hardware sits, and researchers need time-stamped evidence of how the system behaves.

## The racks

![Front of a physical server rack with stacked chassis, drive bays and handwritten labels](assets/physical-server-rack.jpg)

*Physical server rack photographed by Yahya. Rack identity and host mapping have not been confirmed.*

## Project history

In 2025, Emily Ma and colleagues described how to bring monitoring data, logs and a 3D replica of the data center together. In 2026, Victor Cao and colleagues connected physical machines to scene objects and tested whether four local models could use the twin for operator tasks. Emily Ma also studied how resource scheduling could adapt to changes in demand using MIT Supercloud logs.

Yahya Masri and colleagues studied how accurately small models interpret production logs. [Research](publications.md) covers the benchmarking paper, all three abstracts and Victor Cao’s ASSIP poster.

Dr. Chaowei Yang supervises CIDT under project DT-RICH-26-2. The infrastructure extends beyond the monitored subset. See [architecture](architecture.md) for the scope of each reader.

## Research goals

1. **Awareness.** Establish identity, freshness, state and uncertainty at each step from a machine to the scene.
2. **Prediction.** Evaluate whether historical behavior provides useful advance warning. Existing prototypes need baselines.
3. **Simulation.** Test hypothetical changes against observed outcomes. Historical replay alone cannot validate a hypothetical intervention.

Our first priority is [CIDT-Bench](cidt-bench.md). The [scene study](study.md) addresses the timing question separately.
