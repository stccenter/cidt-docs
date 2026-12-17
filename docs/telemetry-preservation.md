# Secondary telemetry preservation and integration

The primary and secondary Prometheus collectors remain independent. They overlap, but do not monitor identical inventories. The database integration keeps the source and timestamps with each observation and gives the primary precedence for shared addresses. It does not merge or backfill historical data.

## Archive preservation

The copied historical archives and their redundant copies were checked against their source manifests. All 25 isolated archive restore checks passed, and all 12 database dump/checksum pairs were verified. A block's nominal metadata range can extend beyond its last observed sample. Passing archive checks does not establish uninterrupted collection or point-in-time recovery.

## Live pilot and expanded canary

One allowlisted secondary endpoint has been writing current scrape, CPU and memory observations every five minutes alongside the existing collector. That pilot writes to separate database storage. Its first automatic run was verified. The existing readers, history, alerts and scene continue to use their original paths.

A December 17 one-time production canary verified an additive read-only view with **176 unchanged primary entries and 80 approved secondary IP candidates**, including the pilot. No IP appeared twice. The pilot was linked to a verified machine identifier; the other candidates remain provisional endpoint identities. Excluded aliases and unresolved conflicts were not merged or onboarded. The canary is a count of endpoints, not 80 verified distinct machines.

The new records preserved source, sample time, evaluation time and the target API's separate last-scrape timestamp. Thirty-five of the 79 new rows had working scrapes and fresh CPU and memory. The other 44 had failed scrapes; this does not establish whether the machines were down. The oldest accepted scrape sample at write was 11.5 seconds old. The current view masks aged-out observations instead of labeling them as failures.

A five-run count-query check had medians of 0.082 ms on the existing view and 0.629 ms on the expanded view. This is not a workload or throughput benchmark. A production transaction savepoint verified that the additive objects could be removed without changing the original view. Repeated ingestion, missing-source masking and recovery passed in an isolated database. No production outage was induced.

## Secondary history and continuous collection

On December 17, the first controlled production history batch recorded 80 distinct approved secondary endpoint observations, including the existing pilot. All 176 primary entries remained intact. The combined current view contained just one pilot entry; the history writer did not add a second pilot current-state record. One asset identity is verified; 79 are provisional endpoint identities.

The independent five-minute schedule was installed after this check. Each committed poll stores an append-only secondary record per approved endpoint for that time slot. It preserves evaluation and sample timestamps, source provenance, and scrape outcomes. A failed scrape is not proof of a host outage. Missing or unavailable inputs become explicit unknown observations, not zero readings. Duplicate time-slot and endpoint pairs are prevented, and history and current-state changes commit together. Repeat writes and atomic rollback were tested in isolation.

The first batch accepted scrape samples no older than 10.7 seconds. The writer measured about 87 ms of database work, including an 8 ms combined-view count, and used about 60 MiB of peak process memory. These are single-batch observations, not a throughput benchmark or a 24-hour result. The first automatic new-slot batch committed at 08:13 UTC on December 17 with 80 distinct observations. The preceding scheduled attempt skipped an already committed slot without duplicating records. The independent watchdog passed and the 24-hour observation started. The 24-hour observation and first post-activation backup coverage verification remain pending. Transport encryption for the writer connection remains deferred; this is not evidence of encrypted transport.

The writer uses a scoped database account with SCRAM-SHA-256 authentication. Transport TLS is a separate, deferred improvement. No legacy consumers were moved, no historical tables were merged, and no older secondary observations were backfilled.

See [Collection jobs](pipeline.md), [Backups and recovery](backup.md), and the [incident diagnosis benchmark](incident-diagnosis-benchmark.md).
