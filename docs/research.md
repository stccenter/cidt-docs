# MCP, logs and forecasting
These research tracks share infrastructure data. Their experiments answer different questions, so their results should stay separate from the proposed awareness study.

See [Research](publications.md) for the log benchmark, three project abstracts and model-level results from Victor Cao’s poster.

## Assistant and spatial actions
The MCP server exposes inventory lookup, measurements, historical queries and scene controls. A bridge carries visualization requests to Omniverse. One example is to resolve a machine, retrieve its latest observations, focus its scene object, and clear a diagnostic highlight.

Across 80 attempts on 20 tasks, four models achieved an overall success rate of 81.25%. Fifty database checks matched their reference queries. Those checks test retrieval against the database. They cannot tell whether the physical asset matched the database.

## An assistant querying fleet history
![Qwen3.5-9B calls get_fleet_metric_trend and produces a CPU usage summary](assets/qwen-fleet-summary.png)

*Qwen3.5-9B uses `get_fleet_metric_trend` to summarize June 7–July 7, 2026. The displayed utilization, uptime and coverage claims have not been independently verified.*

## Historical evidence
The log classification study reports 46,774 production log examples and 95.64% accuracy for Qwen3-4B with retrieval. Recheck the dataset split and experiment version before publication. The publication lists 19 tools. The September 2026 code includes 21.

## Predictive prototypes
The forecast prototype uses a trailing 14-day window, at least seven daily observations and a seven-day default horizon. The anomaly baseline uses 28 days and a three-standard-deviation threshold. Reconcile the archived forecast error and anomaly counts with the publication before reusing those numbers. Evaluate data gaps separately from model error.

## Model hosting and what we can test independently

Yahya and Sahil report that Victor hosted the local model in LM Studio on his MacBook and used Tailscale to reach Zifu's workstation. The repository documents the corresponding separation: the MCP client launches `mcp_files/server.py` over stdio; that server accesses PostgreSQL and the Kit HTTP bridge. Tailscale supplies network reachability between machines. The exact former MacBook client configuration has not been recovered.

On December 7, a model-independent MCP client started the actual stdio server from runtime `ee2f886`, initialized a session and discovered **23 tools**. `resolve_node`, `get_active_alerts` and `get_fleet_health` completed successfully against live PostgreSQL through an SSH tunnel via .22, with read-only transactions enforced. Direct access from the current VPN address was denied by PostgreSQL's host rules; no access rules were changed. The Kit bridge at the Tailscale address was unreachable from this test machine, so spatial tool execution was not tested.

This verifies MCP transport and selected database tools without a model. It does not test an LLM's tool choices or interpretation. The repository contains an OpenRouter agent as an alternative client, but no model API was called. To reproduce the database-tool check from a machine with configured database access:

```powershell
cd D:\DCDT\cidt
python testing_files/mcp_readonly_smoke.py 10.192.20.106
```

Keep the normal daemon running. This check does not edit the scene or database.

### Database tools verified on Zifu's workstation

Yahya ran the same smoke test locally after updating to `ee2f886`:

```powershell
cd D:\DCDT\cidt
python testing_files/mcp_readonly_smoke.py 10.192.20.106
```

```text
PASS initialize/list_tools: 23 tools
PASS get_fleet_health
PASS get_active_alerts
PASS resolve_node
```

This verifies the actual MCP stdio server and three database tools on the workstation. No model or scene mutation was involved.

### Ollama local inference check (December 10)

Yahya installed Ollama **0.40.21** on D: (`D:\Ollama`) and confirmed its model store at `D:\OllamaModels`. The **Qwen 3.5 4B** model downloaded there successfully. A short prompt returned the requested exact phrase. `ollama ps` then showed the 3.1 GB model loaded **100% on the GPU** with a **4,096-token context**.

During the operator-reported Omniverse and HTTP-bridge session, Task Manager screenshots around inference showed 22.5–23.6 GB of 63.9 GB RAM in use and 40.3–41.4 GB available. The GPU view showed 6.8 of 8.0 GB dedicated memory in use, plus 1.8 GB shared. These are brief snapshots, not a controlled before/after comparison or a sustained-load test. The screenshots show Task Manager rather than Omniverse itself.

![Task Manager GPU and memory usage during the Qwen 3.5 4B inference check](assets/ollama-qwen35-4b-gpu-dec10.png)

This establishes basic local inference and shows the small model was GPU-resident at that checkpoint. The 4B model is smaller than Victor's archived models and is only a compatibility smoke check, not a rerun of his 20-task evaluation. The response included a visible “Thinking Process” block, so reasoning behavior also differs from the archived reasoning-off configuration.

The runtime evaluation runner starts its MCP subprocess with the same Python interpreter that runs the harness, which supports Windows virtual environments. It accepts `CIDT_LLM_URL` for an OpenAI-compatible local endpoint and retains `LMSTUDIO_URL` compatibility. Its normal `--model` mode processes all 20 tasks and writes under the archived results directory; use the isolated mode below for the first shakedown.

The private runtime repo now includes `testing_files/ollama_mcp_smoke.py` for one isolated check. It exposes only the read-only `get_fleet_health` tool, enforces read-only PostgreSQL sessions for its MCP child, checks that the database history covers at least 100 nodes, and does not append benchmark records. It has not yet been run on the workstation. After pulling it, run from `D:\DCDT\cidt`:

```powershell
python testing_files/ollama_mcp_smoke.py
```

This checks the Ollama tool call and answer against live PostgreSQL; it does not contact the Omniverse bridge or edit the scene.

#### First Ollama-to-MCP call passed (December 10)

Yahya ran the smoke script on Zifu's workstation. It listed **23 MCP tools**, Ollama selected the read-only `get_fleet_health` tool, MCP executed it against live PostgreSQL, and Ollama then produced an answer. The script does not persist the raw tool payload or benchmark records.

The generated summary reported 176 nodes, 113 up, 63 down, 106 scene-mapped, 3 critical alerts and 43 warnings, with metrics and alerts about 2.4 minutes old at a reported `2026-12-10 21:55 UTC` update. Treat these figures as the model's summary of that call, not a separately audited database query. It described the top-ranked network metric (5.1%) as “elevated”; the output cited no threshold for that interpretation, so it is not an established alert or incident.

This verified one read-only model → MCP → PostgreSQL → model round trip. The bridge and scene were not involved. That smoke check did not run an archived task; the separate T03 run below later covered one archived task.

## What the existing benchmark contains

A benchmark harness is the code that sends a fixed set of tasks to a model, executes its tool calls, records the answers and compares them with reference results. CIDT already has two:

| Harness | What is preserved | What it establishes |
| --- | --- | --- |
| Victor's LM Studio evaluation | `testing_files/run_agent_eval.py`, `grade_runs.py`, `results/tasks.json`, `results/models.json`, 80 run transcripts and `agent_runs.csv` | The archived 20-task, four-model experiment underlying the poster's task results |
| Later OpenRouter suite | `benchmark/`, with 21 development cases and eight held-out cases | A regression and integration baseline for tools, data access, scene actions and restoration; a broader capability evaluation remains a design proposal |

**The poster totals match the archive.** On December 8 we counted 80 recorded attempts: Gemma 4 12B and Devstral Small 2 each passed 17 of 20, gpt-oss-20b passed 16, and Qwen3.5 9B passed 15. These are existing results, not a new model run. The abstract's latency, database-fidelity and forecasting claims require their corresponding timing, fidelity and backtest evidence; the task success table alone does not reproduce them.

**Two earlier archived task runs met their scoring rules; the full evaluation has not been rerun.** The original model manifest specifies LM Studio on an Apple M3 with 24 GB unified memory, model/quantization choices, a 32,768-token context and reasoning settings. Ollama Qwen 3.5 4B completed a read-only fleet-health tool smoke check and earlier T03 and T06 shakedowns. No 20-task rerun or independent regrading has been completed. Current hardware, model quantization, context and live data differ from Victor's experiment, so these are dated setup checks, not an exact recreation of the original inputs or timings. The later Dec 10 evening reruns below were reviewed from their saved transcripts; the runner's `ok` status means a response completed, not that the answer was automatically graded correct.

**T03 passed its archived scoring rule.** On Dec 10, 2026, Qwen 3.5 4B made one call to `get_node_live_telemetry` and finished in 8.05 seconds (0.06 seconds in the MCP tool). The tool returned CPU usage **0.9058%** and `up=1`; the SQL reference snapshots before and after the call both returned the same values. The model answered **0.91%** and said the node was online. That falls within T03's archived ±0.5 percentage-point tolerance. The observation timestamp was `2026-12-10 23:00:01.547587` UTC, about four minutes before the run. This checks one archived task against live data; it does not reproduce Victor's model, context, original data snapshot or 20-task totals. The Omniverse bridge was not needed. The timestamped transcript and CSVs are on the workstation under `.local-benchmark-runs/`, git-ignored and separate from Victor's archived `results/`.

After pulling the runtime update on Zifu's workstation, from `D:\DCDT\cidt` run:

```powershell
$env:CIDT_LLM_URL = "http://localhost:11434/v1/chat/completions"
python testing_files/run_agent_eval.py --model qwen3.5:4b --task-id T03
```

The script checks that the database history contains at least 100 hosts, launches the MCP server with the same Python interpreter, exposes only the T03 read-only tool, captures the database reference immediately before and after the model response, and stores the run in a new timestamped folder. It accepts the local PostgreSQL database when the live-history check passes; the host does not have to be remote. The archived `results/` files are not modified.

**T06 was selected as the next task after T03: count current critical alerts.** It exercises `get_active_alerts` and checks the answer against a fresh SQL snapshot, without involving the Omniverse bridge or any scene-changing tool. The isolated runner now permits T03 and T06, exposing only the matching read-only tool for each task. The workstation command was:

```powershell
cd D:\DCDT\cidt
git pull --ff-only
$env:CIDT_LLM_URL = "http://localhost:11434/v1/chat/completions"
python testing_files/run_agent_eval.py --model qwen3.5:4b --task-id T06
```

T06's archived rule allows the count to differ from the live snapshot by up to two because alerts can change over time. For now, run one task at a time: this makes any unexpected alert count or tool choice easier to inspect before expanding the batch. Each run gets its own timestamped output folder.

**T06 passed its archived scoring rule.** On Dec 10, 2026, the SQL snapshots before and after the call each counted **3** critical alerts. `get_active_alerts` returned three critical records, and Qwen 3.5 4B answered **3**, within the archived ±2 tolerance. It made one tool call and finished in 10.05 seconds (0.073 seconds in the tool). The answer also called each alert “severity level 1.0”; the tool response labels severity as `critical` and separately has `value: 1.0`, so that numeric severity phrasing is an unsupported conflation. The task asks for a count, and the scored count is correct. Its transcript is on the workstation under `.local-benchmark-runs/`, separate from the archived results.

**T07's first attempt did not pass.** The SQL snapshots before and after each returned `HostFilesystemDeviceError` at `critical` severity for `10.192.20.128`, as expected. The model called `query_alert_history` twice and received the matching alert records, but the result included device endpoints such as `10.192.20.131:/mnt/data` and omitted the queried host IP. The model mistook those NFS device endpoints for the monitored node addresses and answered with a general fleet summary instead of the requested alert name and severity.

The transcript also exposed a runner enforcement flaw: although only `query_alert_history` was advertised, the model called `get_fleet_health` and the harness executed it. That call was read-only, but hiding other tools from the prompt alone did not enforce the task allowlist. The runtime now rejects unlisted tool calls before MCP execution, and `query_alert_history` includes the filtered host IP in its output. The T07 attempt above predates these fixes and remains a fail against its archived pass rule.

To rerun T07 after pulling the current runtime:

```powershell
cd D:\DCDT\cidt
git pull --ff-only
$env:CIDT_LLM_URL = "http://localhost:11434/v1/chat/completions"
python testing_files/run_agent_eval.py --model qwen3.5:4b --task-id T07
```

The isolated mode exposes and enforces only `query_alert_history` for T07, captures before/after SQL snapshots, and does not need the scene bridge. The December 10 transcript review below records the latest result.

### Live task transcript review (December 10, 2026, 7:14–7:17 p.m. EST)

Yahya reran T03, T06 and T07 on Zifu's workstation with Ollama Qwen 3.5 4B. The run folders are timestamped `20261211T001441Z`, `20261211T001456Z` and `20261211T001741Z` (00:14–00:17 UTC on Dec 11). Each run completed in one allowed read-only MCP call. Its SQL snapshot before and after was unchanged. The runner reported `ok` for all three because each model returned a final answer; that label is not a semantic score.

- **T03:** `get_node_live_telemetry` returned CPU **0.9086%**, `up=1`, and fresh telemetry about 4.8 minutes old for `10.192.20.117`. The model's requested CPU answer (**0.91%**) matches. Its added description of the node as “healthy” is too broad: the same result reports **85.15% disk use**, above CIDT's 80% warning threshold.
- **T06:** `get_active_alerts` returned three critical alerts, and the model's count of **3** matches the before/after SQL snapshots. The answer incorrectly called `value: 1.0` a “severity level”; the records label severity as `critical` and contain `value` as a separate field.
- **T07:** `query_alert_history` returned three `HostFilesystemDeviceError` records at `critical` severity for `10.192.20.128`, and the model identified those alert names and severity. Their recorded `last_seen` is **June 5, 2026**. The answer's claim that the newest sample was from within the previous 15 minutes is contradicted by that timestamp. The transcript also does not establish that the alerts were continuously firing between their first and last samples or that they are active now.

These reruns confirm tool selection, execution and unchanged read-only snapshots. T03's core numeric answer and T06's count are correct with the noted overstatements; T07 contains a false recency claim. They do not constitute three fully correct benchmark answers, and the full archived evaluation has not been rerun. Their transcripts remain on Zifu under `.local-benchmark-runs/`, outside the archived `results/`.

**A future CIDT assistant is a proposal.** Earlier references to an “STC agent” meant a possible assistant operated by the center using CIDT's existing MCP tools. There is no separate product with that name. An “environment” would supply tasks, observations, permitted actions, reset behavior and scoring around those tools. Reuse the existing runner and restoration checks where they fit before deciding whether another harness is needed.
