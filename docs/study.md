# Measuring awareness

This proposed physical-event-to-visible-scene latency study belongs to CIDT’s **awareness** track. It is separate from the immediate [CIDT-Bench](cidt-bench.md) research program and has not yet measured complete end-to-end transition timing.
**Proposed evaluation** · The team has not yet run the end-to-end experiment.

This proposed study asks whether an operator can tell what changed, where it changed and how old the evidence is. The unit of analysis is one independently observed transition on one identified asset.

## Capture four times
| Time | Source |
| --- | --- |
| Physical event | Independent event record or observer |
| First scrape | Prometheus sample timestamp |
| Database visibility | First independent query that reads the new state |
| Visible change | Time-stamped capture of the correct USD object |

Record UTC and clock offsets. Report the delay at each boundary. The collector's batch timestamp is a useful proxy when studying past incidents, but it precedes the database commit.

## Compare conditions
Replay identical observations with normal updates, a failed scrape, a paused writer and a missing mapping. Compare the current display with an explicit stale-state display. Use an isolated test environment. Sample different points in the five-minute collection cycle.

## Report failures
Count all eligible transitions, including those with no visible update. Report mapping coverage, false healthy displays, missed transitions, median delay and the 95th percentile for observed transitions. Do not impute zero delay for missing events.

## Evidence so far
The December 3 controller recovery in the [change log](changes.md#december-3-2026) gives us a partial timing trace. The [September gap](gap.md) demonstrates a failure mode. Neither case measures rendered scene accuracy.
