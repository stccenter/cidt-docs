# Omniverse and asset mapping
The scene gives each measurement a physical context. A rack position lets an administrator locate the affected hardware. That only works when the selected object represents the correct machine.

## The mapping chain
The historical implementation joins an IP to an inventory row, then reads scene_object_path to find a USD prim. NamedScene_v4.usd is the documented main scene. Cluster.usd contains cluster geometry. Confirm the active scene and code revision on the workstation before using them in an experiment.

## Coverage is unresolved
The standalone mapping workbook had 106 mappings for 176 entries. A repository CSV had 110 for 180 entries. The files describe different populations. Neither fraction establishes current coverage. Reconcile each row with a physical rack and unit and test that the prim resolves.

## Preserving operator intent
The documented status daemon polls every 15 seconds by default. A manual highlight could be overwritten on the next refresh. The proposed design assigns LED state to automatic updates and body color, camera position and visibility to diagnostic actions. Test a refresh during a highlight, then reset the view and verify that live status survives.

## What to verify next
Capture a database change, the daemon read and the first correct rendered frame. A 15-second poll cannot make five-minute input data more recent.
