# Roadmap

## In progress

Reconcile monitored addresses with physical hardware and system identifiers. Investigate failed secondary scrapes and improve classification of the 80 additional entries. Check monitoring coverage and data quality over time.

## Planned

- Add historical PostgreSQL reporting views and trend visualizations.
- Develop compute, storage, network, server exploration and alerting dashboards.
- Verify dependencies before retiring obsolete Grafana data sources.
- Restrict future external dashboard snapshot creation.
- Assign certificate renewal ownership and plan renewal.
- Plan database storage migration to a filesystem with appropriate access controls.

## Verification

Independently count expanded history and test a post-activation restore. Verify alert delivery and scene transition timing. Review remaining security controls separately from the verified Grafana connection.
