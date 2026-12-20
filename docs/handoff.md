# Handoff

After a restart, check the database before opening the display. A working viewer can show old data.

## Restore the display

1. Check the [database volume](workstation.md) and compare the latest metrics and alert batches with the collector timestamps.
2. Open the approved Kit build and scene. Check the bridge and run one status daemon.
3. Match a recent reading to the expected scene object and its light materials. Test stale input separately from a reversible highlight and reset. The [scene tests](scene-tests.md) record what passed.

## Check the tools

Compare the MCP tool list with the deployed revision. Test read access separately from scene changes. The [local agent](cidt-agent.md) and [offline replay](cidt-bench.md) have narrower permissions than the scene runtime.

## Assign responsibility

STC needs a maintainer, escalation path and tested recovery procedure for each collector, the database, graphics stack, scene assets, daemon, bridge and local model. Keep access records, credentials, startup commands, host and room details, service paths, database settings, rollback steps and audit logs in the private runbook.

## Open checks

- Verify [backup coverage and restored access](backup.md), alert delivery and [writer encryption](telemetry-preservation.md).
- Confirm physical identities and measure [time to the first correct frame](study.md).
- Record a known-good scene revision and reference render. Check startup, dependencies and texture appearance separately. An independently reviewed portable bundle with declared dependencies is still a proposal. See the [December 8 review](changes.md#december-8-2026).
