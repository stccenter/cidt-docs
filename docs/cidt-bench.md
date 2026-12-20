# CIDT-Bench

*Can AI Agents Be System Administrators?*

CIDT-Bench investigates how agents use operational evidence under missing, stale, conflicting or incomplete observations. [CIDT-Agent](cidt-agent.md) provides a local reference interface.

## Method

Freeze evidence and its availability cutoff. Allow read-only queries through defined tools. Compute reference values independently and check whether cited receipts support the decisions the agent actually made. Preserve source provenance and distinguish unknown values from zero.

## Development

The project has explored matched development evaluations and reviewed scoring and evidence boundaries. Historical windows were selected after inspection, so separation in time alone does not establish independent incidents. Detailed unpublished results and traces remain restricted. Development examples selected after inspection cannot establish generalization to unseen incidents.

## Limits

A valid response can contain unsupported conclusions. A correct value can lack sufficient evidence. Report completion, formatting, factual accuracy, evidence grounding and abstention separately. Predeclare scoring and incident-level separation before a confirmatory evaluation.

## Related work

[Grafana’s observability research](grafana-research.md) covers a broader live-stack sandbox with deterministic state checks and model-judged rubrics. Its results cannot be directly compared with CIDT scores.
