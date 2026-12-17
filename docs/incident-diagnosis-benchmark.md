# Incident diagnosis benchmark

This page preserves the **December 15 synthetic incident experiments** and their handoff to the later [CIDT-Bench v0.1 program](cidt-bench.md). Do not combine these scores with the new development set or the earlier ASSIP benchmark.

*Research field note, December 15, 2026. Offline development, not a production rollout.*

Can an agent distinguish a failed Prometheus scrape, an archive batch that is not visible, and an application that is actually impaired? These are different measurements. A green dashboard is not proof that a particular machine is healthy. A gap in the archive is not proof that the application failed.

## How the checks work

The agent reads cutoff-limited synthetic evidence through read-only tools. A separate SQL verifier recomputes the expected statuses from the frozen evidence. It grades a citation only when the agent actually read the matching evidence stream. The grader, expected answers, later observations, and real operational telemetry are never sent to the model. Provider limits and malformed tool submissions are tracked separately from incorrect diagnoses. The design draws on [Grafana o11y-bench](https://github.com/grafana/o11y-bench), [ORCA-bench](https://www.alphaxiv.org/abs/2607.28545), and [OpenSRE](https://github.com/Tracer-Cloud/opensre). Unlike a prose rubric, these structured statuses and citations are checked directly without a separate model judge.

## What the pilots found

- **Submission format can affect the result.** In matched histories, a staged JSON answer sometimes listed missing batches even when its explanation said none were missing. A native submission tool avoided that particular contradiction in the directly matched examples. A separate CPU interpretation error persisted: one model treated a value of 1% as 100%.
- **One event-age field was not a general fix.** In a two-case comparison across five free endpoints, adding the correctly calculated event age changed none of nine valid matched outcomes. One model still used the age since arrival rather than the age since the event. A malformed response was counted separately.
- **Fresh synthetic holdout.** Five models attempted 12 cases each. There were 58 valid submissions and two rate limits. Fully correct and evidence-supported: NVIDIA Nemotron 3.5 Super VL, 10/12; Nemotron 3 Ultra, 9/12; Nemotron 3.5 Lightning, 9/12; Nemotron 3 Nano Omni, 6/12; Liquid LFM3 1.7B, 4/10 valid. Four models called a failed target scrape working in a case with healthy peer data and a green dashboard. Three missed a failed scrape when the recovery was not yet visible at cutoff. No valid submission misclassified application status in this small synthetic set.
- **Target-only evidence follow-up.** Removing other hosts' rows changed neither the expected answers nor the citation IDs. Of 60 attempts, 34 were rate-limited. The remaining data yielded five valid same-provider pairs, one of them an identical-input control. None of the five changed outcome. Wrong statuses still occurred with target-only evidence. This run is too sparse to estimate whether target filtering generally helps.

## Real-world anchor and next step

Two previously investigated historical gaps were rechecked against the local archive. Upstream scrape observations were present while the archived batch had no rows. The adjacent archive windows contained rows. The records do not establish application health or exactly when a database row became visible. These are development controls, not additional held-out test cases.

The next test needs repeatable paired coverage, independent incident types, and examples where the right answer is unknown. These pilots do not show that an assistant is ready for unattended operations, or that the 3D display improves diagnosis. See the [benchmark resources](research-resources.md) and [telemetry preservation update](telemetry-preservation.md).

## CIDT-Bench v0.1 offline development set

The first frozen two-source development set includes the approved primary and secondary monitored address scope. It preserves collection-source provenance, gives primary evidence precedence for confirmed shared addresses, and does not assume an address uniquely identifies a physical machine. The common fleet capture is supplemented by separately labeled historical pilot evidence. Secondary alert coverage is unavailable in this release; that is not evidence of zero alerts.

The set has 20 investigations: 14 use historical evidence and six use explicitly synthetic edge cases. A deterministic reader successfully exercised all 20 through the six read-only replay tools and an independent reference grader. That checks the data, tools, and grading pipeline; it is not a model accuracy result or a sealed benchmark. Direct SQL and PromQL access are not part of this version.
