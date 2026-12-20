# Grafana observability research

Grafana Labs released O11y-1 Flash, a specialized open-weight model, alongside an established observability benchmark. The work overlaps with CIDTâ€™s interest in grounded infrastructure investigations. The following comparison draws on Grafanaâ€™s model cards and public repositories.

## Model and training

The [BF16 model card](https://huggingface.co/grafanalabs/o11y-1-flash) describes a 27B vision-language model adapted from Qwen3.8-27B. Grafana reports 11,976 training examples and 790 validation examples, derived from synthetic agent sessions. Each target is an assistant turn with prior conversation and tool results as context. Splitting by scenario reduces turn-level leakage. The validation partition covers 65 scenarios.

LoRA updates selected language projections while vision components remain frozen. Grafana reports a rank of 16, alpha 32 and dropout 0.05. Training uses AdamW, a cosine schedule and a 131,072-token context. Completion cross-entropy includes the target reasoning and answer. The two teacher-forced forward-KL terms weight the prefix by 0.05 and the response by 0.10. The reported run used BF16, six B200 GPUs, one epoch, rank 16 and 499 optimizer updates. The objective combines completion cross-entropy with separate prefix and response forward-KL penalties. Selection favors complete and varied trajectories, which may underrepresent failed workflows. The model card does not establish independent replication of training.

The [FP8 card](https://huggingface.co/grafanalabs/o11y-1-flash-fp8) states that the reported benchmark scores belong to BF16. Quantized deployment needs its own evaluation.

## Benchmark

[o11y-bench](https://github.com/grafana/o11y-bench) runs a Grafana stack with synthetic Prometheus metrics, Loki logs and Tempo traces in Harbor environments. Version 1.1 covers 64 tasks across queries, investigations, APIs and dashboards. A scenario clock anchors telemetry and reference facts.

The [grading implementation](https://github.com/grafana/o11y-bench/tree/main/grading) combines deterministic state checks with rubric judgments. Reference queries can read the stack to supply facts to the judge. The judge checks final answers against criteria and evidence. A deterministic check can inspect saved dashboard state or execute a query against the stack. Rubric judgments remain model-dependent, even when the facts are deterministic. Grading errors are tracked separately and can be excluded from pass rates pending regrading. Judge variability and incomplete tool-result excerpts can affect grading. Offline regrading uses saved truth and retains saved state checks. Live regrading needs a matching scenario clock. The repository warns that scores from versions 1.0 and 1.1 are not comparable.

Grafana reports 52 of 64 tasks passed in all three attempts for Flash at high effort, compared with 41 of 64 for the base model at low effort. Pass^3 requires all three successes. Pass@3 requires at least one. Providers and effort settings differ in the headline comparison, so it does not isolate the effect of training. The results are vendor-reported and do not measure CIDT performance.

## Architecture and access

The [Grafana MCP server](https://github.com/grafana/mcp-grafana) exposes data queries, dashboard inspection and, when authorized, changes to dashboards and other resources. The agent runtime supplies the model and tool orchestration. The server does not itself enforce the modelâ€™s reasoning quality.

Grafana documents read-only mode and scoped service accounts. Limit permissions at the data source as well as the tool layer. Query access can reveal sensitive data or consume resources. Keep write capabilities separately authorized.

## Comparison with CIDT

| Dimension | Grafana | CIDT |
| --- | --- | --- |
| Evidence | Synthetic metrics, logs, traces and dashboard state | Frozen infrastructure observations with source and time provenance |
| Environment | Recreated stack and MCP workflows | Restricted local agent and offline replay |
| Grading | Deterministic checks plus model-judged rubrics | Structured reference values and receipt checks |
| Scope | Querying, investigation and state changes | Infrastructure interpretation, identity and freshness |
| Reproducibility | Scenario clock, task specs and saved artifacts | Frozen evidence, cutoffs and independent reference checks |

Grafana already addresses grounding, replay and reproducibility. CIDT cannot claim novelty for those ideas alone. Historical infrastructure evidence may support a narrower contribution if its provenance, identity and missingness can be independently verified. Shared addresses, incomplete coverage and selected episodes limit causal and generalization claims.

## Manuscript positioning

Frame the contribution around the specific research question and validated evidence boundaries. Compare against Grafanaâ€™s task and grading design explicitly. Avoid claiming superior accuracy, unique grounding or real-world causality without matched evaluation. Separate system implementation, software validation and agent performance.

## Integration options

The existing [Grafana dashboard](grafana.md) offers a reporting interface. A future read-only MCP adapter could expose approved views and direct-source queries to a local agent. Pin tool schemas, model version, context budget, serving configuration and permissions. Validate source selection and timestamp semantics before comparing tools.

A 27B model needs materially more memory than the small local reference model. BF16 and FP8 have different serving requirements and evidence of quality. Review hardware, data residency and operational costs before deployment. No integration or model experiment was run for this documentation review.

## Research gaps

- Test evidence availability and source conflicts separately from query correctness.
- Measure incident diversity and shared physical identities before claiming independent cases.
- Report incomplete runs and formatting failures in the denominator.
- Audit reference agreement and receipt sufficiency, including unknown states and negative controls.
- Predefine repeated trials and report uncertainty. Separate model-judge variability from deterministic checks.

## Sources

- [Grafana release announcement](https://grafana.com/blog/introducing-grafana-o11y-1-flash/)
- [BF16 model card](https://huggingface.co/grafanalabs/o11y-1-flash) and [FP8 model card](https://huggingface.co/grafanalabs/o11y-1-flash-fp8)
- [Introducing o11y-bench](https://grafana.com/blog/o11y-bench-open-benchmark-for-observability-agents/)
- [Benchmark repository](https://github.com/grafana/o11y-bench) and [leaderboard](https://o11ybench.ai/leaderboard/)
- [Grading design](https://github.com/grafana/o11y-bench/blob/main/grading/README.md)
- [Grafana MCP server](https://github.com/grafana/mcp-grafana)
- [Published leaderboard artifacts](https://huggingface.co/datasets/grafanalabs/o11y-bench-leaderboard)

## Evidence limits

Grafana’s public tasks exercise a running synthetic stack. A fixed scenario clock and versioned specifications support repeatability. A real stack can still differ from a historical production archive in retention, missing samples, changing identity and collection failures. Conversely, frozen replay cannot by itself demonstrate safe edits or live recovery.

CIDT’s structured grader can check exact values and receipt availability. It can miss reasonable answers outside its schema or reject valid evidence combinations. Audit false rejections and distinguish the official score from any sensitivity analysis. A deterministic grader can faithfully reproduce an incorrect reference.

Grafana reports that training used synthetic sessions from internal evaluations. Scenario-level separation reduces leakage within that dataset. Public documentation does not establish independence from all public benchmark tasks or provide an independently replicated training run. A matched comparison would need common tasks, tool permissions, time budgets, serving settings and incident-level splits.

The [release notes](https://grafana.com/whats-new/2026-12-10-introducing-grafana-o11y-1-flash--an-open-weight-model-for-observability/) describe self-hosted research use. The model card reports different effort settings and providers, with no inference billing for Flash. Cost savings and general superiority cannot be inferred from the reported scores.
