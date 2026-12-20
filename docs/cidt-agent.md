# CIDT-Agent

CIDT-Agent is a local reference harness for infrastructure investigations. Its restricted gateway exposes six read-only tools for fleet health, alerts, node resolution, live telemetry and trends.

## Scope

The original gateway reads primary telemetry. It does not control collectors or the scene. The offline benchmark reuses tool interfaces against frozen evidence from both sources.

## Limits

Successful calls do not establish correct diagnosis. Local inference depends on model memory, context budget and available tools. Validate answers against the evidence actually returned. See [CIDT-Bench](cidt-bench.md).
