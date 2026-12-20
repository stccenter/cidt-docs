# Change log

## Grafana integration and research review

- Added the [unified infrastructure overview](grafana.md), with a five-minute refresh and a dated inventory snapshot.
- Documented [Grafana database connectivity](database.md) and the continued operation of both collection pipelines.
- Recorded the dashboard audit and cleanup. Data-source retirement and further hardening remain open on the [roadmap](roadmap.md).
- Reviewed [O11y-1 Flash and o11y-bench](grafana-research.md), including training, grading and implications for CIDT research.

We recorded these checks in December 2026. The linked pages give the measurements and test conditions.

## December 19, 2026

- Closed the [CIDT-Bench development evaluation](cidt-bench.md#development-results). The v0.3 replay reproduced 1,410 field grades across 330 attempts. Strict success was 0/330; the separate fenced-response diagnostic yielded 12/330.
- Screened 12 historical windows for the next development set. Seven groups met the temporal separation criteria. No new model evaluation was run.

## Secondary collection follow-up

- The [.33 log check](telemetry-preservation.md) found 288 of 288 batches and 23,040 observations. The watchdog passed. The backup catalog includes the history; restore and independent row counts remain open.

## December 17, 2026

- The first scheduled [secondary batch](telemetry-preservation.md) committed 80 observations at 08:13 UTC.
- We ran six investigations per [CIDT-Agent revision](cidt-agent.md) after offline testing. A separate Open WebUI session retrieved fleet health.
- The deterministic reader passed all 20 [CIDT-Bench cases](cidt-bench.md). Model scores remain open.

## December 15, 2026

- A separate SQL verifier checked 12 [synthetic incidents](incident-diagnosis-benchmark.md). Five models returned 58 valid attempts out of 60.
- We verified checksums for two cohorts of historical blocks and backed up all 12 database dumps independently. At this point 18 of 25 [restore checks](telemetry-preservation.md) had passed. The remaining seven passed later.

## December 14, 2026

The [batch review](pipeline.md) found a fully busy logical CPU on a host averaging 4.69%. Prometheus also had fresh samples during two gaps in the database.

## December 12, 2026

At 01:11 Eastern both feeds had 01:10 records. We compared the [tables](database.md) with the December 5 restore and replayed seven daily batches. All 1,232 reachability values matched. We traced the [August drops](telemetry.md), [collection gaps](pipeline.md) and [recurring alerts](alerts.md).

## December 10, 2026

After the [25H2 upgrade](windows.md), we checked PostgreSQL, both feeds and the live display. We then tested [Ollama and MCP](research.md) and repeated [three operator tasks](model-tests.md).

## December 9, 2026

We checked memory with the scene open and the bridge and daemon off. [Disk cleanup](windows.md) freed 10.7 GB and setup passed its space check. We also collected [benchmark references](research-resources.md).

## December 8, 2026

- [Windows Update](windows.md) restarted the workstation. Both feeds recorded all 288 five-minute batches for the day.
- We checked [expired input and scene reset](scene-tests.md) without stopping a production writer.
- All 29 bundle checksums matched. STC preserved nine live USD layers and the Kit app and extension source, excluding two generated cache files. Two referenced textures were missing. NVIDIA material dependencies and the build environment still needed work.
- STC saved credential-free copies of both deployed collector scripts, their original hashes and dependency versions in the private runtime repository. Cron paths stayed unchanged.

## December 7, 2026

- An [in-person restart](memory.md) relieved memory pressure. We checked remote access, collection and backup. The evening audit found one read-only filesystem and two critical disk-space alerts. We made no storage changes.
- The collector began recording [empty alert batches](pipeline.md). We checked [bridge updates and watchdog recovery](scene-tests.md) and tested three [MCP reads](research.md) without a model.

## December 6, 2026

- The [daemon dry run](scene-tests.md) reached the database. We traced the separate startup steps for the viewer, bridge and daemon.
- The [memory investigation](memory.md) pointed to retained thread handles. Stopping Windows Update did not release the allocation. The system drive had about 4.40 GiB free.
- We checked the [scheduled dump](backup.md) by checksum and full decode.

## December 5, 2026

- We traced the [September gap](gap.md) and restored a [manual backup](backup.md) from the workstation database.
- The OpenStack controller lacked a [scene path](scene.md). Omniverse opened `NamedScene_v4.usd` without a bridge listener. We saved a process dump when [Kit froze](memory.md).

## December 4, 2026

We separated dashboard warnings from critical email and excluded duplicate root readings. Eleven [rules](alerts.md) passed evaluation before we added the three job checks. We removed the failing VictoriaMetrics remote writer configuration. Its local data directory was empty and we found no verified remote history.

## December 3, 2026

- We extended Prometheus retention. Existing history remained queryable. Removing four approved legacy datasets reduced root usage from 76% to 4%. We could not confirm a backup of those datasets.
- Yahya restored the OpenStack controller. The first successful scrape followed boot by about 42 seconds. We later located the [first recovery row](database.md) but had no timestamp for the visible change.
