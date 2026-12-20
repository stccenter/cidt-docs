# Infrastructure monitoring

Grafana provides an operational view of CIDTâ€™s unified PostgreSQL inventory. The digital twin continues to map the original scene nodes. Agent research uses separately scoped evidence interfaces.

## Infrastructure overview

The GGS Computing Infrastructure folder contains the unified **01 — Infrastructure Overview** dashboard. It refreshes every five minutes and shows unique assets, reachability, scrape failures, unconfirmed assets and stale or unknown observations.

Panels also show infrastructure categories, inventory reachability, highest CPU and memory utilization, collector freshness and the unified inventory.

## December 20 snapshot

| Category | Count |
| --- | ---: |
| Unique registered addresses | 256 |
| Reachable | 149 |
| Scrape failures | 63 |
| Unconfirmed | 44 |
| Stale or unknown observations | 0 |

These are point-in-time dashboard observations. Scrape failures do not prove outages. Unconfirmed entries are not confirmed offline machines. Inventory reachability does not measure uptime. The 44 unconfirmed entries have not been established as the same set as the previously failing secondary scrapes.

## Audit

The team reviewed dashboards, snapshots, data sources and service health. A Grafana database backup was created and its integrity checked before cleanup. Obsolete experimental dashboards were removed, eight legacy dashboards archived and 14 snapshots removed.

The overview was set as the administratorâ€™s personal homepage. Other usersâ€™ homepages were not changed.

## Follow-up

Data-source retirement and further hardening remain open. See the [roadmap](roadmap.md).
