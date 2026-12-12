# Telemetry and identity
Each configured target has an endpoint. The collector extracts its IP address to join measurements to an inventory record. The current scheme assumes a stable relationship between the address and the machine.

## What a scrape means
| Observation | Interpretation |
| --- | --- |
| up = 1 | Prometheus successfully read the endpoint |
| up = 0 | The scrape failed. Power state remains unknown |
| No recent sample | The monitoring path or target list may have changed |
| Fresh row, empty field | An individual query may have failed or the exporter may lack that metric |

A December audit found 53 routing failures, eight refused connections and two timeouts across 63 unavailable targets. No successful scrape was found for those targets in a 14-day check. Their retirement status is unknown.

## When did reachability change?
Of the 176 addresses in the May 25 to December 12 history, 92 responded at every recorded check, 63 never responded and 21 did both. Failed scrapes accounted for 3,308,317 of 9,210,432 observations (35.92%). Counting each failed check on a silent target tells us little about how often machines went down.

All 15 addresses that stopped responding on August 1 did so again on August 22, along with six others. In both cases the [collector](pipeline.md#follow-a-metrics-batch) saved a row for every target. The number of reachable addresses returned to 113 at the next check.

| Batch (Eastern) | Previous check | At this check | Next check |
| --- | ---: | ---: | ---: |
| Aug 1, 08:50 | 113 | 98 | 113 |
| Aug 22, 19:45 | 113 | 92 | 113 |

All 26 batches we checked across the two hours contained 176 distinct IPs. The [stored samples](database.md#reading-a-transition) show when the scrapes failed. They cannot tell us whether the machines or a shared part of the monitoring path stopped responding.

## Resolution and retention
Prometheus 3.4.1 scrapes every ten seconds. The database samples selected values every five minutes, so an interruption between snapshots can disappear from the research dataset. The original local retention was 15 days. On December 3 we changed it to one year. The change preserves available and incoming samples. It cannot bring back expired samples.

In a later December 12 query, four addresses accounted for all 141,354 samples with disk use at or above 90%. Across 5,902,793 reachable samples, no recorded CPU or memory value reached 90%. Brief peaks can fall between samples, and a missing value tells us nothing about utilization. The [disk alert rules](alerts.md#notification-policy) use different thresholds.

## Identity risks
An address can move. Multiple exporters can also share an IP. A historical study needs a dated inventory that binds each observation to an asset and its physical location. A unique IP in a snapshot only checks the database join.
