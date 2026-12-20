# Model tests

On December 10 we repeated selected tasks from the [ASSIP operator benchmark](publications.md). We checked the returned values separately from the conclusions the models drew.

## Archived experiments

We found two earlier programs that gave models fixed tasks, ran their tool calls and compared the answers with reference results.

| Harness | What is preserved | What it establishes |
| --- | --- | --- |
| Victor's LM Studio evaluation | `testing_files/run_agent_eval.py`, `grade_runs.py`, `results/tasks.json`, `results/models.json`, 80 run transcripts and `agent_runs.csv` | The archived 20-task, four-model experiment underlying the poster's task results |
| Later OpenRouter suite | `benchmark/`, with 21 development cases and eight held-out cases | A regression and integration baseline for tools, data access, scene actions and restoration; a broader capability evaluation remains a design proposal |

**The poster totals match the archive.** On December 8 we counted 80 recorded attempts: Gemma 4 12B and Devstral Small 2 each passed 17 of 20, gpt-oss-20b passed 16, and Qwen3.5 9B passed 15. These are existing results, not a new model run. The abstract's latency, database-fidelity and forecasting claims require their corresponding timing, fidelity and backtest evidence; the task success table alone does not reproduce them.

## Test conditions

Victor ran LM Studio on an Apple M3 with 24 GB of unified memory. His manifest records the models, quantization, reasoning settings and 32,768-token context. Our hardware, quantization, context, prompts and live data differed. We repeated three tasks with Qwen 3.5 4B through Ollama and ran T07 three times with Llama 3.2 3B. The runner records `ok` when a response completes, even if the answer is wrong.

The T03 script checks for at least 100 hosts in the local or remote PostgreSQL history. It starts MCP with the same Python interpreter, exposes one read tool and takes SQL snapshots before and after the response. Each run saves its transcript and CSVs in a timestamped folder under `.local-benchmark-runs/` on the workstation. Git ignores that directory. Victor’s `results/` stay intact.

## CPU readings

Qwen called `get_node_live_telemetry` once. The tool and both SQL snapshots agreed on **0.9058% CPU** and `up=1`. The sample came from `2026-12-10 23:00:01.547587` UTC, about four minutes before the run. Qwen reported **0.91%** and said the node was online. The CPU answer passed T03’s ±0.5 percentage-point tolerance. The run took 8.05 seconds, including 0.06 seconds in MCP.

## Critical alerts

For T06 the runner exposed only `get_active_alerts`. Neither task needed the bridge. Qwen and both SQL snapshots counted **three critical alerts**. The rule allows a difference of two because alerts can change during the call. The run took 10.05 seconds, including 0.073 seconds in the single tool call.

The count passed. Qwen also called each alert “severity level 1.0.” The tool returned `critical` as the severity and `value: 1.0` as a separate field.

## Alert history

**The initial T07 attempt failed before the runner enforcement fix.** Its SQL snapshots before and after returned `HostFilesystemDeviceError` at `critical` severity for `[address withheld]`. The model called `query_alert_history` twice and also called `get_fleet_health`; it received alert records with device endpoints such as `[address withheld]:/mnt/data` but without the queried host IP, then mistook device endpoints for monitored node addresses and returned a fleet summary instead of the alert name and severity. This is an earlier failure, not the result of the later isolated reruns.

The transcript also exposed a runner enforcement flaw: although only `query_alert_history` was advertised, the model called `get_fleet_health` and the harness executed it. That call was read-only, but hiding other tools from the prompt alone did not enforce the task allowlist. The runtime was subsequently changed to reject unlisted tool calls before MCP execution, and `query_alert_history` was changed to include the filtered host IP in its output. The initial attempt remains a fail against its archived pass rule.

**The isolated T07 retest is complete.** It used the current read-only runner, exposed and enforced only `query_alert_history`, captured before/after SQL snapshots, and did not require the scene bridge. Three Qwen 3.5 4B runs and three Llama 3.2 3B runs were completed; see the transcript review and mini-benchmark below. Their transcripts remain in the workstation's git-ignored `.local-benchmark-runs/`.

### 19:14–19:17 EST · Transcripts

Yahya reran T03, T06 and T07 on Zifu's workstation with Ollama Qwen 3.5 4B. The run folders are timestamped `20261211T001441Z`, `20261211T001456Z` and `20261211T001741Z` (00:14–00:17 UTC on Dec 11). Each run completed in one allowed read-only MCP call. Its SQL snapshot before and after was unchanged. The runner reported `ok` for all three because each model returned a final answer; that label is not a semantic score.

- **T03:** `get_node_live_telemetry` returned CPU **0.9086%**, `up=1`, and fresh telemetry about 4.8 minutes old for `[address withheld]`. The model's requested CPU answer (**0.91%**) matches. Its added description of the node as “healthy” is too broad: the same result reports **85.15% disk use**, above CIDT's 80% warning threshold.
- **T06:** `get_active_alerts` returned three critical alerts, and the model's count of **3** matches the before/after SQL snapshots. The answer incorrectly called `value: 1.0` a “severity level”; the records label severity as `critical` and contain `value` as a separate field.
- **T07:** `query_alert_history` returned three `HostFilesystemDeviceError` records at `critical` severity for `[address withheld]`, and the model identified those alert names and severity. Their recorded `last_seen` is **June 5, 2026**. The answer's claim that the newest sample was from within the previous 15 minutes is contradicted by that timestamp. The transcript also does not establish that the alerts were continuously firing between their first and last samples or that they are active now.

These reruns confirm tool selection, execution and unchanged read-only snapshots. T03's core numeric answer and T06's count are correct with the noted overstatements; T07 contains a false recency claim. The full archived evaluation has not been rerun. Their transcripts remain on Zifu under `.local-benchmark-runs/`, outside the archived `results/`.

### T07 comparison

Yahya completed three isolated runs each with Ollama `qwen3.5:4b` and `llama3.2:3b` on the original T07 prompt, against the same live database and read-only tool restriction. All six calls completed; each made one tool call and had runner status `ok`. The archived pass rule checks only for the alert name and severity, so it does not catch unsupported claims about recency, continuity, current firing state or device mountpoints.

| Model | Runs passing archived name/severity rule | Per-run total time range | Repeated finding | Assessment |
| --- | ---: | ---: | --- | --- |
| Qwen 3.5 4B | 3/3 | 9.05–9.97 s | All three answers named `HostFilesystemDeviceError` and `critical`, but also said it had fired continuously and its newest sample was within about 15 minutes. | The name and severity pass the narrow rule. The recency claim is false: history's `last_seen` is June 5, 2026. The rows do not establish continuous firing or current active state. |
| Llama 3.2 3B | 1/3 | 1.00–1.29 s | Two runs passed `alertname: "get_active_alerts"` to the history tool, received empty results and said no active alert was found. The third named the alert and severity but said the three devices shared one mountpoint. | One run passes the narrow name/severity rule, but none of the three answers is fully accurate. The devices have distinct mountpoints: `/mnt/data`, `/datastorage` and `/data`. |

These are three local diagnostic runs per model, not a controlled latency study; the timing ranges are descriptive only.

**Where the false “~15 minutes” came from:** the system prompt's freshness instruction says, “if the newest metric timestamp is more than ~15 minutes old, warn the user that the ingest pipeline may be stalled.” It separately says metrics are scraped about every five minutes. The history tool returned `last_seen: 2026-06-05T00:43:01` for each alert record; it did not return a recent timestamp. Qwen appears to have applied the metric-freshness instruction to historical alert `last_seen`, then incorrectly called it recent. The harness did not supply the 15-minute value, and the observed database result contradicts the claim.

The data sources answer different questions: T07's reference queries `alert_history`, whose latest matching sample was June 5, while Yahya separately verified that the latest `alert_snapshots` batch had no matching firing rows. The history shows a recorded critical alert, not evidence that it is firing now. The original wording (“has been firing”) implies current state, while its ground truth is historical; the system prompt's broad instruction to treat query results as current adds to that ambiguity. T07's prompt and scoring should distinguish historical records from currently firing alerts and penalize unsupported recency/continuity claims. That task/scoring change has not yet been made.
