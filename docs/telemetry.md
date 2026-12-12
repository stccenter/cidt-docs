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

On August 1 at 08:50 Eastern, 15 addresses changed from reachable to unreachable in the same five-minute window. On August 22 at 19:45 Eastern, all 21 did. A shared problem along the monitoring path could explain the timing. The [stored samples](database.md#reading-a-transition) alone cannot identify the cause.

## Resolution and retention
Prometheus 3.4.1 scrapes every ten seconds. The database samples selected values every five minutes, so an interruption between snapshots can disappear from the research dataset. The original local retention was 15 days. On December 3 we changed it to one year. The change preserves available and incoming samples. It cannot bring back expired samples.

## Identity risks
An address can move. Multiple exporters can also share an IP. A historical study needs a dated inventory that binds each observation to an asset and its physical location. A unique IP in a snapshot only checks the database join.
