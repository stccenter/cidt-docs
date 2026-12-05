# Collection jobs
Two Python scripts run every five minutes on the monitoring server. Each commits its own PostgreSQL transaction and publishes its own success timestamp.

## Metrics
The metrics job queries Prometheus for reachability, CPU, memory, disk capacity, load, network rates, disk throughput and uptime. It builds a lookup by IP and iterates over the reachability results. It updates inventory and current rows, then appends a history row per target.

The job records one UTC timestamp before commit. A failed individual query can leave fields empty. An absent target may leave an old current row in place. Check the age of each row before calling a machine healthy.

## Alerts
The alert job reads the Prometheus ALERTS series, including pending and firing states. It appends snapshots. A successful poll can yield zero alerts, so the age of the last alert row alone cannot establish whether the job ran.

## Parallel jobs
A separate exporter writes CSV files every minute. A cleanup job runs every five minutes and removes copies older than five minutes. Its downstream consumer is unknown. A hardware script also updates Node Exporter's textfile collector every five minutes.

## Missing capability
Neither main job backfills an interrupted interval. Before adding replay, define how to distinguish original observations from reconstructed values and prevent duplicate batches.
