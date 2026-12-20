# CIDT-Bench

*Can AI Agents Be System Administrators?*

We give agents the same evidence and check whether their answers follow from what they could see at the time. [CIDT-Agent](cidt-agent.md) provides the reference implementation.

## Research questions

1. **Capability:** How effectively can AI agents investigate real computing infrastructure using operational telemetry?
2. **Evidence access:** How does access to different telemetry interfaces affect diagnostic performance?
3. **Reliability:** Can agents produce grounded conclusions under stale, missing, conflicting or incomplete evidence?

## Version 0.1

We froze v0.1 at `de17952bde4d870ed4b563f33f6cb8461bb29f80`. A frozen dataset and hash-pinned manifest preserve source, timestamps, units and evidence availability. The replay covers **176 primary and 80 additional secondary addresses**. Captured evidence for confirmed overlaps is retained from both sources; primary has precedence in the combined view. The total is not a count of verified physical machines.

## How replay works

1. Set a cutoff for when the event happened and when the evidence became available.
2. Let the agent run new queries through the six offline tools.
3. Compute expected values independently in SQLite. Keep them out of the model input.
4. Compare the evidence receipts with the results the tools returned.

## Validation

| Development validation | Result |
| --- | --- |
| Investigations | 20: 14 historical-evidence tasks and six synthetic fixtures |
| Deterministic reader validation | All 20 passed independent factual and receipt checks |
| Software regression checks | 188 passed |
| Model scores for this release | Not yet reported |

The historical cases use one joint fleet capture and earlier secondary-pilot history. They are not 14 independent incidents. No actual historical disk or network observations or complete alert feed are available in this freeze. Secondary alert coverage is unknown, not zero. Synthetic checks test edge conditions without labeling them as real incidents.

## Development results

After v0.1, we evaluated v0.2 and v0.3 on matched development investigations. The v0.3 closeout covered 330 attempts across nine tickets and 1,410 primary fields. The same workstation and matched slots supported comparison. These are exploratory results from reviewed development evidence.

| Check | v0.3 result |
| --- | --- |
| Strict end-to-end passes | 0/330 |
| Secondary joint passes using the single-fence diagnostic | 12/330 |
| Completed responses | 154/330 |
| Raw responses admitted by the parser | 39/330 |
| Single-fence diagnostic parses | 111/330 |
| Independent replay of primary field grades | 1,410 reproduced |

The 12 diagnostic passes came from one model across three tickets. Parsing a response does not establish that its decisions are correct or grounded. The diagnostic permits one complete fenced response and remains separate from the strict score. The remaining attempts include incomplete runs. We retain all 330 in the denominator.

The archive replay reproduced four reports. A further 250 controlled checks examined parsing, numerical boundaries and evidence matching. These checks validate the scoring software. They add no independent incidents.

## Next development set

We screened 12 historical windows and found seven temporally separated groups suitable for further development. Four concern resource behavior, two contain censored collector observations and one is a routine comparison. The records do not establish independent failure causes or verified physical identities.

The next set needs more incident diversity and evidence of recovery across sources. We will qualify reference answers and evidence access before testing. The reviewed windows remain outside any blind evaluation. No new model results are available for this expansion.

## Planned comparisons

Compare predefined tools only, restricted direct queries only, and hybrid access on matched frozen evidence and budgets. Direct SQL, PromQL and hybrid access **are not implemented**. Track factual accuracy, unsupported claims, evidence grounding, uncertainty and completion separately from tool calls, tokens and latency. These development cases cannot establish autonomy or statistical improvement.

## Earlier experiments

- [Victor Cao’s ASSIP work](publications.md#2026-assip-poster): a separate published operator benchmark.
- [December 15 synthetic experiments](incident-diagnosis-benchmark.md): earlier incident diagnosis and cutoff studies, not v0.1 cases.
- [CIDT-Agent v0.2 verification](cidt-agent.md#workstation-results): exploratory workstation execution results, not independently graded reasoning.

## Grafana comparison

[Grafana’s observability research](grafana-research.md) provides a useful comparison for evidence grounding, reproducibility and grading. Its synthetic running stack covers metrics, logs, traces and dashboard changes. CIDT’s historical evidence raises additional questions about source precedence, availability and asset identity. Neither approach establishes superior agent performance without a matched evaluation.
