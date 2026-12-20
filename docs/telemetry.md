# Telemetry

A successful scrape means Prometheus reached an endpoint. A failed scrape does not establish that the machine is powered off.

## States

| Observation | Interpretation |
| --- | --- |
| Successful scrape | Endpoint responded to the collector |
| Failed scrape | Collection failed; machine state is unknown |
| Unconfirmed inventory entry | No confirmed reachability observation for the dashboard category |
| Stale or unknown field | Evidence is unavailable or too old for the applicable policy |

A fresh batch can contain missing or older individual fields. Keep sample time, query evaluation and stored batch time separate. CPU rates describe a window of samples.

## Identity

The expanded inventory contains 256 distinct registered addresses. Addresses can move or share exporters. Reconcile physical hardware and system identifiers before claiming asset identity. See [Grafana](grafana.md) for the dated dashboard snapshot.

## Source precedence

For confirmed overlaps the primary observation wins, including a failed primary scrape. Preserve source provenance and timestamps. The earlier secondary failure count and dashboard unconfirmed category have different definitions and cannot be assumed to match.
