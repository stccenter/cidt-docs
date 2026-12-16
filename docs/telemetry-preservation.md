# Secondary telemetry preservation

*Operations field note, December 15, 2026. Preservation and validation in progress; no production merge.*

An inventory review confirmed that two Prometheus collectors overlap but are not equivalent. The secondary collector adds responding endpoints that the primary collector does not see. One candidate appears to be an alias, so additional responding endpoints should not be equated with additional physical machines. CIDT still reads from the primary collector only.

## Verified so far

- Two cohorts of 24 historical time-series blocks each were copied and verified with per-file SHA-256 checksums. Representative blocks were opened with a version-matched Prometheus in isolation and queried. The two cohorts cover different periods; neither is a claim of continuous coverage.
- The older archive and a second copy of the telemetry backup are still transferring. At the December 15 evening check, **18 of 25 older archive blocks** had passed isolated recovery checks. The restore test reads copied blocks and does not change either live collector.
- All **12 database dumps** and their checksums were separately copied and verified. This establishes that the checked files match; it is not a claim that every possible database recovery path has been tested.
- A block's metadata endpoint can extend beyond the last observed sample. Recovery reports distinguish the nominal block range from the range actually observed by a query.

## What still needs verification

Finish the outstanding copies, match their contents against the source inventory and checksums, and test the remaining archive blocks. A later integration should start in isolation, preserve which collector contributed each observation, and resolve shared targets before combining alerts or availability counts. Production collectors, dashboards, and alert routing were not changed by this work.

For the related benchmark work, see the [incident diagnosis benchmark](incident-diagnosis-benchmark.md).
