# Incident diagnosis

We tested synthetic incidents offline on December 15, 2026. These experiments preceded the [CIDT-Bench development set](cidt-bench.md).

A dashboard can stay green while a scrape fails. We asked agents to distinguish three observations. Did the scrape succeed? Could the agent see the archive batch? Was the application impaired?

## Method

We gave each agent read-only tools and synthetic records available at a fixed cutoff. A separate SQL verifier computed the expected states and checked citations against the streams the agent actually read. The model never saw the grader, expected answers, later records or real operational telemetry.

We counted provider limits and malformed submissions separately from wrong diagnoses. The design draws on [Grafana o11y-bench](https://github.com/grafana/o11y-bench), [ORCA-bench](https://www.alphaxiv.org/abs/2607.28545) and [OpenSRE](https://github.com/Tracer-Cloud/opensre). Structured answers let us check each state and citation directly without a model judge.

## Pilot results

- **Submission format can affect the result.** In matched histories, a staged JSON answer sometimes listed missing batches even when its explanation said none were missing. A native submission tool avoided that particular contradiction in the directly matched examples. A separate CPU interpretation error persisted: one model treated a value of 1% as 100%.
- **One event-age field was not a general fix.** In a two-case comparison across five free endpoints, adding the correctly calculated event age changed none of nine valid matched outcomes. One model still used the age since arrival rather than the age since the event. A malformed response was counted separately.

## Synthetic holdout

Five models attempted 12 cases each. Two requests hit rate limits, leaving 58 valid answers.

| Model | Correct and supported / valid |
| --- | ---: |
| NVIDIA Nemotron 3.5 Super VL | 10/12 |
| Nemotron 3 Ultra | 9/12 |
| Nemotron 3.5 Lightning | 9/12 |
| Nemotron 3 Nano Omni | 6/12 |
| Liquid LFM3 1.7B | 4/10 |

Four models reported a successful scrape for a failed target when a peer looked healthy and the dashboard was green. Three missed a failure when recovery fell outside the cutoff. Every valid submission classified application status correctly in this small set.

## Target-only evidence

Removing other hosts' rows changed neither the expected answers nor the citation IDs. Of 60 attempts, 34 were rate-limited. The remaining data yielded five valid same-provider pairs, one of them an identical-input control. None of the five changed outcome. Wrong statuses still occurred with target-only evidence. This run is too sparse to estimate whether target filtering generally helps.

## Historical checks

Two previously investigated historical gaps were rechecked against the local archive. Upstream scrape observations were present while the archived batch had no rows. The adjacent archive windows contained rows. The records do not establish application health or exactly when a database row became visible. These are development controls, not additional held-out test cases.

The next test needs repeatable paired coverage, independent incident types, and examples where the right answer is unknown. These pilots do not show that an assistant is ready for unattended operations, or that the 3D display improves diagnosis. See the [benchmark resources](research-resources.md) and [telemetry preservation update](telemetry-preservation.md).
