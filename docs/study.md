# Scene latency

How long does it take a change on a machine to appear on the right rack? We propose following one independently observed transition on one identified asset at a time. We have yet to measure the full delay.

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


## Recorded timings

| Check | Timing | What it measures |
| --- | ---: | --- |
| December 3 controller recovery | About 42 s | Boot to first successful Prometheus scrape |
| Collection schedule | 5 min | Interval between scheduled database batches |
| Scene daemon | 15 s | Default wait between completed polling cycles |
| Single-node scene check | 273 s | Age of the metrics when queried, about 4 min 33 s |
| Watchdog | 60 s | Configured missing-update threshold |
| Watchdog test | 89 s | Stale display observed after updates stopped |

These figures come from separate [scene tests](scene-tests.md), collection schedules and the [controller recovery record](changes.md#december-3-2026). The 89-second observation confirms the stale display was present by that check. It does not locate the first frame when the threshold was crossed.

## Still to measure

We do not have a synchronized physical-event-to-first-correct-frame measurement. The collection and daemon intervals are configured waits. The age of a metric is a point-in-time observation. Adding these values would not give a measured end-to-end delay.
