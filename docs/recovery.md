# A controller comes back between snapshots
**December 3, 2026** · Field observation

Yahya Masri brought the OpenStack controller back online after weeks of failed scrapes. We could reconstruct when monitoring first saw it and when the next database batch recorded it. A December 5 inventory check found the controller (129.174.21.66) online with a null scene path. The [status daemon](scene.md) skips that row. This case measures collection through PostgreSQL. It cannot establish that an LED changed during recovery. We do not have a December 3 mapping snapshot.

## Recovery timeline
| Eastern time | Observation |
| --- | --- |
| 11:45:01 | Last database snapshot marked down |
| 11:46:49 | Boot time reported by the operating system |
| 11:47:31 | First successful scrape |
| 11:50:02 | First database snapshot marked up |

The first successful scrape followed boot by about 42 seconds. The first up row was timestamped about 193 seconds after boot. Its uptime field corresponds to roughly 192.5 seconds. Both measurements trace back to the same exporter.

## When did the problem start?
On October 25 at 05:40 UTC, the controller was the sole addition to a list of 63 unavailable targets. Roughly 39 days and 11 hours elapsed between the recorded state changes. The record does not tell us how long the machine was physically off.

## What this means for the proposed experiment
We added separate observations for database visibility and the rendered frame to the [evaluation plan](study.md). Without them, a short collection delay could hide an indefinitely stale display.
