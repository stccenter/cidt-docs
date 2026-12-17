# CIDT-Bench: Can AI Agents Be System Administrators?

CIDT-Bench is the current benchmark research priority. **CIDT** is the computing infrastructure digital twin and research environment. **[CIDT-Agent](cidt-agent.md)** is the reference investigation harness. **CIDT-Bench** evaluates how agents interpret operational evidence. The [awareness study](study.md) instead asks how quickly a physical event becomes the correct visible scene change; prediction and simulation remain separate directions.

## Proposed research questions
1. **Capability:** How effectively can AI agents investigate real computing infrastructure using operational telemetry?
2. **Evidence access:** How does access to different telemetry interfaces affect diagnostic performance?
3. **Reliability:** Can agents produce grounded conclusions under stale, missing, conflicting or incomplete evidence?

## v0.1 development release
The deterministically validated development release is pinned to `de17952bde4d870ed4b563f33f6cb8461bb29f80`. A frozen dataset and hash-pinned manifest preserve source, timestamps, units and evidence availability. The replay covers **176 primary and 80 additional secondary addresses**. Captured evidence for confirmed overlaps is retained from both sources; primary has precedence in the combined view. The total is not a count of verified physical machines.

The six offline tools execute valid new queries on the frozen evidence. A separate SQLite reference computes expected values. Evidence receipts are checked against the tool results the agent actually received. Cases apply fixed cutoffs to the event and its availability; gold values are not model inputs.

| Development validation | Result |
| --- | --- |
| Investigations | 20: 14 historical-evidence tasks and six synthetic fixtures |
| Deterministic reader validation | All 20 passed independent factual and receipt checks |
| Software regression checks | 188 passed |
| Model scores for this release | Not yet reported |

The historical cases use one joint fleet capture and earlier secondary-pilot history. They are not 14 independent incidents. No actual historical disk or network observations or complete alert feed are available in this freeze. Secondary alert coverage is unknown, not zero. Synthetic checks test edge conditions without labeling them as real incidents.

## Planned comparisons and metrics
Compare predefined tools only, restricted direct queries only, and hybrid access on matched frozen evidence and budgets. Direct SQL, PromQL and hybrid access **are not implemented**. Track factual accuracy, unsupported claims, evidence grounding, uncertainty and completion separately from tool calls, tokens and latency. The 20 development cases do not establish model accuracy, operational autonomy or statistical improvement.

## Related results, not combined
- [Victor Cao’s ASSIP work](publications.md#2026-assip-poster): a separate published operator benchmark.
- [December 15 synthetic experiments](incident-diagnosis-benchmark.md): earlier incident diagnosis and cutoff studies, not v0.1 cases.
- [CIDT-Agent v0.2 verification](cidt-agent.md#v0-2-workstation-verification): exploratory workstation execution results, not independently graded reasoning.
