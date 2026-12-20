# Collection jobs

The primary metrics and alert jobs commit separately every five minutes. An independent secondary writer records approved observations on the same interval. Neither depends on the 3D viewer.

## Metrics

The metrics job joins scrape status with CPU, memory, disk, load, network and uptime observations. It updates current state and appends history. A batch timestamp can precede commit visibility.

## Alerts

The primary alert job stores pending and firing observations with a batch marker. A successful empty poll clears the previous firing set. A failed poll leaves the prior batch to age out. Email delivery requires its own verification.

## Secondary collection

The secondary writer preserves source, evaluation time, sample time and scrape outcome. Current and historical changes commit together. Duplicate endpoint and slot pairs are prevented. Missing input produces unknown observations.

The [secondary collection record](telemetry-preservation.md) describes the completed log check. Compare each writer independently when investigating a gap.
