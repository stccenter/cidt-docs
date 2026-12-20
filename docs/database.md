# Database

PostgreSQL stores processed current observations and history. Its unified reporting layer preserves primary precedence and deduplicates confirmed overlaps. Grafana reads a dedicated reporting view.

## Connectivity

PostgreSQL 18.4 supports TLS with a minimum version of TLS 1.2. The Grafana connection was independently observed using TLS 1.3 with AES-256-GCM-SHA384. Grafana verifies the server certificate and uses SCRAM-SHA-256 with a restricted reporting account. The connection pool is limited to three open connections.

TLS was enabled by configuration reload without restarting PostgreSQL. Both collection pipelines continued updating afterward. Other connections are not necessarily required to use TLS.

## Reporting

The current view supports the [infrastructure overview](grafana.md). Historical reporting views remain planned. Keep observation time, evaluation time and database visibility distinct.

## Recovery

See [backups](backup.md) for restore scope. Connection configuration, account details, key storage and access controls belong in restricted operational records.
