# A Windows Update restart stops the scene

December 8, 2026 · Field observation

The Windows System log (User32 event 1074) records Windows Update initiating a planned workstation restart at **7:29:09 a.m. Eastern**. Windows reported its last boot at **7:29:33 a.m. Eastern**. The December 7 manual restart was a separate event.

Later that day, the operator found Omniverse and the previously open terminals closed. The log identifies Windows Update as the source of the restart, not the Remote Desktop disconnect. It does not identify the specific update.

This observation does not establish whether PostgreSQL resumed receiving metrics and alert snapshots or exactly how long the scene was unavailable. To verify recovery, check both feeds for fresh post-reboot records, then restart the scene, bridge, and one status daemon. Confirm a visible update against a fresh database observation.
