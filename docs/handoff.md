# Startup and STC handoff

Private operator documentation holds startup commands, credentials handling, recovery access, host and room details, database connection settings and audit logs. This public page records responsibilities and verification gates.

## Start the workstation display
The Kit application, scene, bridge and status daemon are distinct dependencies. Verify the expected scene, keep only one daemon active, and confirm the display against fresh database observations after a restart. Closing a viewer or remote window is not a collector outage.

## Start or test MCP
Verify the tool catalog appropriate to the revision and test reads separately from reversible scene operations. The production runtime, local reference harness and frozen replay adapter have different permissions and scope.

## Dependencies and configuration
The collector hosts, database, workstation graphics stack, scene assets, daemon, bridge and local model each need an owner and a recovery procedure. Cloning a repository alone does not recreate the deployed environment.

## What STC controls, and what still needs verification
Keep an access-controlled handoff with named maintainers, escalation paths and proof of tested access. Record backup restoration, alert delivery, full identity mapping, transport encryption and scene timing separately. See [workstation history](workstation.md), [scene verification](scene.md), and [backups](backup.md).

## Run the two scene tests and file audit
Test stale-data detection and reversible visual changes without treating an isolated pass as proof of end-to-end timing. Compare both data provenance and expected scene bindings.

## December 8 bundle review
The dated scene and bundle findings remain in [Omniverse and asset mapping](scene.md). Raw operator output, paths and administrative instructions should remain in private documentation.

## December 8 build and texture check
Scene startup, asset dependency completeness and material appearance are separate checks. Record a known-good scene revision and reference render before testing portability.

## Proposed portable-scene plan
An independently reviewed scene bundle with declared dependencies is still a proposed reproducibility improvement, not a replacement deployment.
