# The collector ran for 18 days without saving a row
**September 14 to October 2, 2026** · Incident investigation

A monthly count showed just 43.9% of the expected September rows. Looking at the gap between consecutive records uncovered a failure that crossed the month boundary.

## Evidence in Eastern time
| Time | Event |
| --- | --- |
| Sep 14, 00:19 | Windows reported virtual memory exhaustion |
| Sep 14, 00:20 | Last complete database batch |
| Sep 14, 00:22 | PostgreSQL completed a checkpoint |
| Sep 14, 00:35 | Connections rejected during recovery |
| Oct 2, 14:06 | Database completed recovery after restart |
| Oct 2, 14:10 | First complete batch after the gap |

## Why the numbers match
There were 5,350 five-minute intervals between the boundary batches. Excluding the successful endpoint gives 5,349 missed batches. At 176 targets per batch, that is 941,424 expected records. The collector log independently recorded 5,349 consecutive failures, including 5,324 recovery-mode errors.

The December 12 check of [all four gaps over 15 minutes](pipeline.md#gaps-in-metric-collection) found the same September and October boundaries in the metrics history.

## Evidence and uncertainty
[Zifu’s workstation](workstation.md) has 64 GB of physical RAM. Windows attributed about 100 GiB of committed virtual memory to kit.exe. Several services failed in the same window. The evidence supports memory pressure as a possible trigger. It does not prove a leak or explain the duration of database recovery.

The new [job checks](alerts.md) watch successful commits. A [backup](backup.md) preserves what arrived. Neither can reconstruct samples that expired before anyone noticed.
