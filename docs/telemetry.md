# Telemetry

CIDT reads two Prometheus sources, .22 (primary) and .33 (secondary). For confirmed overlaps, the primary reading takes precedence.

A successful scrape tells us that Prometheus reached an endpoint. A failed scrape tells us where to start looking. The machine may still be running.

## What a scrape means

| Observation | Interpretation |
| --- | --- |
| up = 1 | Prometheus successfully read the endpoint |
| up = 0 | The scrape failed. Power state remains unknown |
| up = 0 with a CPU reading | The five-minute CPU calculation can still include earlier samples |
| No recent sample | The monitoring path or target list may have changed |
| Fresh row, empty field | An individual query may have failed or the exporter may lack that metric |

A December audit found 53 routing failures, eight refused connections and two timeouts across 63 unavailable targets. No successful scrape was found for those targets in a 14-day check. Their retirement status is unknown.

## Reachability

Of the 176 addresses in the May 25 to December 12 history, 92 responded at every recorded check, 63 never responded and 21 did both. Failed scrapes accounted for 3,308,317 of 9,210,432 observations (35.92%). Counting each failed check on a silent target tells us little about how often machines went down.

All 15 addresses that stopped responding on August 1 did so again on August 22, along with six others. All 26 batches we checked across the two hours contained 176 distinct IPs. The number of reachable addresses returned to 113 at the next check.

| Batch (Eastern) | Previous check | At this check | Next check |
| --- | ---: | ---: | ---: |
| Aug 1, 08:50 | 113 | 98 | 113 |
| Aug 22, 19:45 | 113 | 92 | 113 |

On August 22 the mean CPU reading was 13.83%. The 92 responding targets averaged just 0.57%. The 21 that missed the scrape still had CPU readings averaging 71.89%. On August 1 the corresponding averages were 0.61% and 14.05%.

The [collector](pipeline.md#metrics) averages CPU activity across cores over five minutes. We cannot tell how busy those machines were at the instant the scrape failed or what caused the failure.

## Sample intervals

Prometheus 3.4.1 scrapes every ten seconds. The database samples selected values every five minutes, so an interruption between snapshots can disappear from the research dataset. The original local retention was 15 days. On December 3 we changed it to one year. The change preserves available and incoming samples. It cannot bring back expired samples.

The oldest data on .22 at the December 12 check went back to November 18. We could still read the August [database records](database.md#reading-a-transition), but Prometheus returned no samples for the August 22 check.

In an earlier count that day, four addresses accounted for all 141,354 reachable samples with combined disk use at or above 90%.

The December 12 review found 134 CPU readings below zero, the lowest about −0.39%. Treat these as invalid measurements. Among rows with `up = 1`, the highest recorded host CPU average was 55.00% and the highest memory use was 89.58%. A single busy core can disappear in the average, just as a [nearly full filesystem](alerts.md#notification-policy) can disappear in the host total.

## Asset identity

An address can move. Multiple exporters can also share an IP. A historical study needs a dated inventory that binds each observation to an asset and its physical location. A unique IP in a snapshot only checks the database join.

## Field age

Use a measurement’s own event time when it exists, alongside evaluation and availability times. A fresh batch can contain a stale field, an unavailable field, or an actual failed scrape. CPU rate age can refer to its evaluation window rather than a raw sample. Do not substitute working secondary data for a failed primary scrape on a confirmed overlap. The [secondary writer](telemetry-preservation.md) records its scope independently; comparable secondary alert coverage has not been established.

## Unified reporting

The [Grafana overview](grafana.md) combines the two sources with primary precedence. Registered addresses can be unconfirmed or have failed scrapes. Neither state establishes a physical outage.
