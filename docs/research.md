# MCP and forecasting

The Model Context Protocol (MCP) connects an assistant to the database and the scene. We tested the connection first, then [checked how models used the tools](model-tests.md).

## Scene controls

The MCP server exposes inventory lookup, measurements, historical queries and scene controls. A bridge carries visualization requests to Omniverse. One example is to resolve a machine, retrieve its latest observations, focus its scene object, and clear a diagnostic highlight.

The [ASSIP evaluation](publications.md#operator-benchmark) checked retrieval against database queries. Physical identity requires a separate check at the rack. The September 2026 code exposed 21 tools. See [tool counts](cidt-agent.md#tool-counts) for the other revisions.

## Fleet history

Qwen3.5-9B used `get_fleet_metric_trend` to summarize June 7–July 7, 2026. We have yet to verify its utilization, uptime and coverage claims.

## Log classification

The [log study](publications.md#yahya-masri-system-logs) used Linux severity labels. Check the dataset split and experiment version before reusing the accuracy figures.

## Forecasts and anomalies

The forecast prototype uses a trailing 14-day window, at least seven daily observations and a seven-day default horizon. The anomaly baseline uses 28 days and a three-standard-deviation threshold. Reconcile the archived forecast error and anomaly counts with the publication before reusing those numbers. Evaluate data gaps separately from model error.

## Model hosting

Yahya and Sahil report that Victor hosted the local model in LM Studio on his MacBook and used Tailscale to reach Zifu's workstation. The repository documents the corresponding separation: the MCP client launches `mcp_files/server.py` over stdio; that server accesses PostgreSQL and the Kit HTTP bridge. Tailscale supplies network reachability between machines. The exact former MacBook client configuration has not been recovered.

On December 7, a model-independent MCP client started the actual stdio server from runtime `ee2f886`, initialized a session and discovered **23 tools**. `resolve_node`, `get_active_alerts` and `get_fleet_health` completed successfully against live PostgreSQL through an SSH tunnel via .22, with read-only transactions enforced. Direct access from the current VPN address was denied by PostgreSQL's host rules; no access rules were changed. The Kit bridge at the Tailscale address was unreachable from this test machine, so spatial tool execution was not tested.

The client tested retrieval without calling a model API. The repository also includes an OpenRouter client. Yahya repeated the same three reads locally on the workstation at `ee2f886`. Neither check required a scene change or stopping the daemon.

### December 10 · Ollama

Yahya installed Ollama **0.40.21** on D: (`[operator path withheld]`) and confirmed its model store at `[operator path withheld]`. The **Qwen 3.5 4B** model downloaded there successfully. A short prompt returned the requested exact phrase. `ollama ps` then showed the 3.1 GB model loaded **100% on the GPU** with a **4,096-token context**.

During the operator-reported Omniverse and HTTP-bridge session, Task Manager screenshots around inference showed 22.5–23.6 GB of 63.9 GB RAM in use and 40.3–41.4 GB available. The GPU view showed 6.8 of 8.0 GB dedicated memory in use, plus 1.8 GB shared. These are brief snapshots, not a controlled before/after comparison or a sustained-load test. The screenshots show Task Manager rather than Omniverse itself.

![Task Manager GPU and memory usage during the Qwen 3.5 4B inference check](assets/ollama-qwen35-4b-gpu-dec10.png)

This establishes basic local inference and shows the small model was GPU-resident at that checkpoint. The 4B model is smaller than Victor's archived models and is only a compatibility smoke check, not a rerun of his 20-task evaluation. The response included a visible “Thinking Process” block, so reasoning behavior also differs from the archived reasoning-off configuration.

The runtime evaluation runner starts its MCP subprocess with the same Python interpreter that runs the harness, which supports Windows virtual environments. It accepts `CIDT_LLM_URL` for an OpenAI-compatible local endpoint and retains `LMSTUDIO_URL` compatibility. Its normal `--model` mode processes all 20 tasks and writes under the archived results directory; the isolated checks below kept those records separate.

The private runtime repo now includes `testing_files/ollama_mcp_smoke.py` for one isolated check. It exposes only the read-only `get_fleet_health` tool, enforces read-only PostgreSQL sessions for its MCP child, checks that the database history covers at least 100 nodes, and does not append benchmark records. The check leaves the Kit bridge and scene untouched.

#### First tool call

Yahya ran the smoke script on Zifu's workstation. It listed **23 MCP tools**, Ollama selected the read-only `get_fleet_health` tool, MCP executed it against live PostgreSQL, and Ollama then produced an answer. The script does not persist the raw tool payload or benchmark records.

The generated summary reported 176 nodes, 113 up, 63 down, 106 scene-mapped, 3 critical alerts and 43 warnings, with metrics and alerts about 2.4 minutes old at a reported `2026-12-10 21:55 UTC` update. Treat these figures as the model's summary of that call, not a separately audited database query. It described the top-ranked network metric (5.1%) as “elevated”; the output cited no threshold for that interpretation, so it is not an established alert or incident.

This verified one read-only model → MCP → PostgreSQL → model round trip. The bridge and scene were not involved. That smoke check did not run an archived task; we used T03 for the first archived task.

See the [model tests](model-tests.md) for task results and transcript checks.

## Grafana research

The [O11y-1 Flash comparison](grafana-research.md) examines training, MCP integration, evaluation and implications for CIDT.
