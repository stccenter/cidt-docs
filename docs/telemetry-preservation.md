# Secondary telemetry preservation and integration

The primary and secondary Prometheus collectors remain independent. They overlap, but do not monitor identical inventories. The database integration keeps the source and timestamps with each observation and gives the primary precedence for shared addresses. It does not merge or backfill historical data.

## Archive preservation

The copied historical archives and their redundant copies were checked against their source manifests. All 25 isolated archive restore checks passed, and all 12 database dump/checksum pairs were verified. A block's nominal metadata range can extend beyond its last observed sample. Passing archive checks does not establish uninterrupted collection or point-in-time recovery.

## Live pilot and expanded canary

One allowlisted secondary endpoint has been writing current scrape, CPU and memory observations every five minutes alongside the existing collector. That pilot writes to separate database storage. Its first automatic run was verified. The existing readers, history, alerts and scene continue to use their original paths.

A December 17 one-time production canary verified an additive read-only view with **176 unchanged primary entries and 80 approved secondary IP candidates**, including the pilot. No IP appeared twice. The pilot was linked to a verified machine identifier; the other candidates remain provisional endpoint identities. Excluded aliases and unresolved conflicts were not merged or onboarded. The canary is a count of endpoints, not 80 verified distinct machines.

The new records preserved source, sample time, evaluation time and the target API's separate last-scrape timestamp. Thirty-five of the 79 new rows had working scrapes and fresh CPU and memory. The other 44 had failed scrapes; this does not establish whether the machines were down. The oldest accepted scrape sample at write was 11.5 seconds old. The current view masks aged-out observations instead of labeling them as failures.

A five-run count-query check had medians of 0.082 ms on the existing view and 0.629 ms on the expanded view. This is not a workload or throughput benchmark. A production transaction savepoint verified that the additive objects could be removed without changing the original view. Repeated ingestion, missing-source masking and recovery passed in an isolated database. No production outage was induced.

## Continuous expansion is not enabled

The isolated writer tests passed, including duplicate suppression and handling an uncertain commit response without replaying the write. A reporting error after the first canary commit was corrected; the saved data had been verified separately without another write. The production database rejected the expanded writer's restricted login, so the additional schedule was not installed. The one-endpoint pilot is unaffected. The next completed nightly backup will be checked for the new tables and view; coverage is not yet verified.

A separate loopback-only PostgreSQL rehearsal verified enabling TLS and rolling it back by reload, without changing the server process. The dedicated test role connected using certificate hostname verification and a SCRAM-SHA-256 access rule. Plaintext, a wrong certificate hostname, a different database, and writes to the legacy table were rejected. The legacy test client worked before, during, and after the change. This was a local rehearsal, not a production security or compatibility check. Production activation still requires verification on the database workstation, and the 24-hour observation has not started.

After access is approved and configured, the expansion should use an independent five-minute job with bounded execution, separate logs and freshness checks. Each new source needs verified access and explicit membership. If a secondary inventory cannot be verified, the expanded view masks those readings and continues to report the primary independently. No MCP, alert or Omniverse migration, archive merge, or historical backfill is part of this change.

See [Collection jobs](pipeline.md), [Backups and recovery](backup.md), and the [incident diagnosis benchmark](incident-diagnosis-benchmark.md).
