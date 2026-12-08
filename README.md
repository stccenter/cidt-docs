# Computing Infrastructure Digital Twin

Public research and engineering documentation for the NSF Spatiotemporal Innovation Center at George Mason University. This repository is `stccenter/cidt-docs`; runtime code is maintained separately in the private [stccenter/cidt](https://github.com/stccenter/cidt) repository. Vercel deploys only this documentation repository. [Start with the overview](docs/overview.md).


## Get started

- [Overview](docs/overview.md)
- [Origins and scope](docs/history.md)

## System

- [Architecture](docs/architecture.md)
- [Telemetry and identity](docs/telemetry.md)
- [Collection jobs](docs/pipeline.md)
- [Zifu’s Windows workstation](docs/workstation.md)
- [Database and clocks](docs/database.md)
- [Omniverse and asset mapping](docs/scene.md)

## Operations

- [Startup and STC handoff](docs/handoff.md)

- [Alerts and blind spots](docs/alerts.md)
- [Backups and recovery](docs/backup.md)

## Research

- [Research](docs/publications.md)
- [Measuring awareness](docs/study.md)
- [MCP, logs and forecasting](docs/research.md)

## Field notes

- [A controller comes back](docs/recovery.md)
- [18 days without a row](docs/gap.md)
- [Change log](docs/changes.md)

## Maintaining this record

Edit the Markdown in docs, update the dated change log and add new pages to navigation.json. Use relative Markdown links. Run `npm ci` then `npm test` to validate links and build the standalone browser edition in dist/index.html. Open it directly in a browser. Each build is a snapshot. The GitHub Markdown and localhost reader share the same `docs/` source; localhost rebuilds that source on each page request. Commit and push the source, navigation, assets and reader files together to keep both views aligned. The generated `dist/` directory is intentionally not tracked.

The local deployment notes include internal host addresses. Review and redact them before sharing. Keep credentials, raw logs and private evidence outside the repository. Label historical results and distinguish proposals from verified changes.

## Local preview

Run `npm ci` once, then `npm run dev`. Open http://localhost:4173 and refresh after edits. Only the generated reading view is served on loopback. Stop with Ctrl+C.
