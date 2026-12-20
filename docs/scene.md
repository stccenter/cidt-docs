# Omniverse

The digital twin maps inventory entries to objects in the USD scene. The status daemon updates power and alert indicators through the scene bridge. Reachability reflects a scrape, not a physical power sensor.

## Scope

The original scene maps 106 nodes. The expanded inventory does not automatically add scene mappings. Physical identity and first-correct-frame timing remain separate checks.

## Freshness

Missing or aged observations can be shown as unknown. A heartbeat watchdog detects missing daemon updates while the viewer is running. See [scene tests](scene-tests.md).
