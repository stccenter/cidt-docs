# Secondary collection

The Prometheus inventories on .22 (primary) and .33 (secondary) overlap. We kept the original history intact and added a separate writer for approved secondary endpoints. We did not backfill older observations.

## Archive checks

The copied historical archives and their redundant copies were checked against their source manifests. All 25 isolated archive restore checks passed, and all 12 database dump/checksum pairs were verified. A block's nominal metadata range can extend beyond its last observed sample. Passing archive checks does not establish uninterrupted collection or point-in-time recovery.

## Pilot and first write

We started with one approved endpoint and verified its first scheduled write. Every five minutes the pilot saved scrape status, CPU and memory separately from the primary feed.

On December 17 we tested the expanded view with a single production write. It returned 176 original and 80 additional addresses, including the pilot, with no duplicates. We verified the pilot’s machine identifier. The other 79 identities remain provisional. We excluded aliases and unresolved conflicts.

The new records preserved source, sample time, evaluation time and the target API's separate last-scrape timestamp. Thirty-five of the 79 new rows had working scrapes and fresh CPU and memory. The other 44 had failed scrapes; this does not establish whether the machines were down. The oldest accepted scrape sample at write was 11.5 seconds old. The current view masks aged-out observations instead of labeling them as failures.

A five-run count-query check had medians of 0.082 ms on the existing view and 0.629 ms on the expanded view. This is not a workload or throughput benchmark. A production transaction savepoint verified that the additive objects could be removed without changing the original view. Repeated ingestion, missing-source masking and recovery passed in an isolated database. No production outage was induced.

## Scheduled writes

The expanded writer initially failed a database access check. After resolving it, we recorded 80 distinct secondary observations in one controlled history batch. All 176 primary entries remained intact and the pilot appeared once in the current view. We then enabled the five-minute schedule.

Each poll appends one record per approved endpoint and time slot. A unique endpoint and slot pair prevents duplicate writes. The writer saves the source, evaluation time, sample time and scrape outcome. Missing inputs produce an unknown state.

Current values and history commit together. We tested repeat writes and rollback in isolation.

## First results

The first controlled batch used scrape samples at most 10.7 seconds old. Database work took about 87 ms, including 8 ms to count the combined view. Peak process memory was about 60 MiB. One batch gives us no sustained throughput estimate.

The scheduler skipped a slot that already had records. At 08:13 UTC on December 17 it committed 80 observations for the next slot. The independent watchdog passed. The 24-hour check below later passed.

## 24-hour check

The .33 writer logged 288 of 288 five-minute batches, each with 80 observations, for 23,040 total. There were no missing or duplicate slots. All 176 primary entries remained present. The watchdog passed throughout, including the latest batch at 1:58 p.m. ET.

Forty-four of the 80 endpoints failed every scrape. Their power state remains unknown. One batch had complete resource metrics for 33 endpoints instead of the usual 35.

The backup catalog includes the expansion history. We have yet to independently count the PostgreSQL rows or [test a restore](backup.md). No production changes were made during the check.

## Connection

The writer authenticates with SCRAM-SHA-256 using a scoped account. Transport encryption requires a separate TLS change, which we deferred.

See [Collection jobs](pipeline.md), [Backups and recovery](backup.md), and the [incident diagnosis benchmark](incident-diagnosis-benchmark.md).
