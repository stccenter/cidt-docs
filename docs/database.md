# Database and clocks
PostgreSQL holds CIDT's processed history. It can preserve a record after Prometheus expires the corresponding raw measurement.

## December 12, 2026 audit

The full database contains both successful and failed scrapes, as well as pending and firing alerts. The smaller CSV extracts used for the initial benchmark review contained only successful scrapes and firing alerts. The full history gives us more states to study, but repeated observations of one condition can account for many rows.

The read-only check of `cidt_db` began at 01:11 EST on December 12 on PostgreSQL 18.4 for Windows. Both active feeds had samples at 01:10 EST. The table shows exact counts and the first and last stored timestamps to the second. These bounds include the [September collection gap](gap.md).

| Table | Rows | First sample (UTC) | Last sample (UTC) |
|---|---:|---|---|
| `server_metrics_history` | 9,210,432 | May 25 22:28:00 | Dec 12 06:10:01 |
| `alert_snapshots` | 2,390,604 | Jun 5 00:34:53 | Dec 12 06:10:01 |
| `alert_history` | 142,443 | May 25 22:33:01 | Jun 5 00:43:01 |

The alert sources overlap briefly on June 5. Check for duplicate observations before combining them. PostgreSQL's `n_live_tup` estimate for `alert_history` was zero even though `COUNT(*)` returned 142,443. The three tables occupied 2,246 MB, 666 MB and 71 MB respectively, including indexes. The other three tables were `server_metrics_current`, `server_inventory` and `alert_collection_batches`. Their estimated row counts were 176, 176 and 1,169.

### Scrape results

| Result | Observations | Share | Distinct IPs |
|---|---:|---:|---:|
| Successful (`up = 1`) | 5,902,115 | 64.08% | 113 |
| Failed (`up = 0`) | 3,308,317 | 35.92% | 84 |

The two counts sum to the full metrics history. An IP can occur in both groups. The query did not measure how many changed state. A failed scrape establishes that Prometheus could not read the endpoint. The 35.92% figure cannot be interpreted as fleet downtime. See [telemetry and identity](telemetry.md).

### Alert snapshots by rule

The audit found **2,390,356 firing rows and 248 pending rows**. Two critical rules accounted for 95.55% of all firing rows. A benchmark sampled uniformly from these rows would mostly ask about disk space or filesystem device errors.

| Rule | Severity | Firing rows | Firing IPs | Pending rows | Pending IPs |
|---|---|---:|---:|---:|---:|
| HostOutOfDiskSpace | Critical | 1,211,711 | 16 | 4 | 2 |
| HostFilesystemDeviceError | Critical | 1,072,202 | 16 | 3 | 2 |
| NFSDeviceError | Warning | 53,176 | 16 | 138 | 16 |
| DiskSpaceWarning | Warning | 30,095 | 13 | 39 | 13 |
| ClockUnsynchronized | Warning | 16,184 | 7 | 42 | 7 |
| DiskSpaceCritical | Critical | 4,630 | 2 | 6 | 2 |
| FilesystemReadOnly | Critical | 2,317 | 1 | 2 | 2 |
| DiskExhaustion72h | Critical | 41 | 1 | 12 | 1 |
| CIDTAlertsETLStale | Critical | 0 | 0 | 1 | 1 |
| CIDTMetricsETLStale | Critical | 0 | 0 | 1 | 1 |

IP counts are distinct within each rule and state. Neither collector-staleness rule appeared in the firing results. The audit found no explicit resolved rows. To count incidents, group repeated observations by alert identity and check consecutive successful polls. A gap in collection leaves the resolution time uncertain. The [December 7 batch metadata](database.md#alert-batch-metadata) helps distinguish a successful empty poll from a missing one.

## December 12 follow-up on scrape transitions

**Only 21 of 176 IPs changed scrape state.** The earlier 35.92% failed-sample share includes repeated failures from 63 IPs that never responded in the recorded history. The other 92 IPs responded at every recorded check. These groups reconcile with the earlier totals of 113 IPs with a success and 84 with a failure.

### Two August clusters

For each IP, the query compared consecutive observations ordered by timestamp and row ID. It counted changes only when the samples were between one second and eight minutes apart. The eight-minute cutoff is provisional for the five-minute collection schedule.

The query found **37 transitions from reachable to unreachable and 37 in the reverse direction**. Just two five-minute windows contained failures on multiple IPs.

| Window start (UTC) | Window start (Eastern) | Distinct IPs losing reachability |
|---|---|---:|
| Aug 1, 2026 12:50 | Aug 1 08:50 EDT | 15 |
| Aug 22, 2026 23:45 | Aug 22 19:45 EDT | 21 |

These windows account for at least 36 of the 37 failure transitions. The August 22 window alone includes every IP that changed state. A shared collection or network issue could produce this pattern. The queries cannot identify the cause or confirm simultaneous machine outages.

### Observed recovery intervals

The duration query paired a failed scrape transition with the next recovery for the same IP, stopping at missing states or gaps over eight minutes. It found **36 complete intervals**. All were under 15 minutes. The mean was 4.55 minutes, the median 4.39 minutes, and the 95th percentile and maximum both rounded to 4.76 minutes.

These intervals run from the first failed sample to the first successful one. Actual outage duration is unknown. The transition query also applied a one-second minimum separation that the pairing query did not use. The aggregate results cannot explain why 37 transitions in each direction yielded 36 complete pairs. Check the individual timestamps before assigning the difference to a collection gap.

## Candidate alert episodes

The follow-up query grouped firing rows by rule, severity, IP, instance, device and mount point. The first observation in each group started an episode, as did each subsequent observation more than eight minutes after the previous one. The later query counted 138 more firing rows than the earlier audit. The two reads used separate database snapshots.

| Rule | Firing rows | Candidate episodes | Distinct IPs |
|---|---:|---:|---:|
| HostOutOfDiskSpace | 1,211,711 | 142 | 16 |
| HostFilesystemDeviceError | 1,072,202 | 124 | 16 |
| NFSDeviceError | 53,245 | 46 | 16 |
| DiskSpaceWarning | 30,134 | 26 | 13 |
| ClockUnsynchronized | 16,205 | 14 | 7 |
| DiskSpaceCritical | 4,636 | 4 | 2 |
| FilesystemReadOnly | 2,320 | 2 | 1 |
| DiskExhaustion72h | 41 | 2 | 1 |
| **Total** | **2,390,494** | **360** | — |

The two most frequent rules account for 266 of 360 candidates (73.9%). Missing polls can split one persistent alert into several episodes. Several rules or devices can also describe the same underlying incident. For benchmark design, verify each candidate against collection records and keep related observations from one event together when separating development and test cases.

## Gaps in metric collection

Four intervals between consecutive distinct timestamps across the entire metrics table exceeded 15 minutes. This check cannot detect a missing individual IP while other IPs continue reporting.

| Previous observation (UTC, 2026) | Next observation (UTC, 2026) | Minutes apart |
|---|---|---:|
| May 25 22:43:25 | May 25 23:00:02 | 16.61 |
| Jul 9 13:45:01 | Jul 9 14:20:01 | 35.00 |
| Sep 10 15:15:01 | Sep 10 15:30:02 | 15.01 |
| Sep 14 04:20:02 | Oct 2 18:10:01 | 26,749.99 |

The longest interval matches the [September incident investigation](gap.md). The other three intervals have no cause established by this query. The table shows elapsed time between recorded observations, including the normal collection interval.

## Where the database lives
PostgreSQL 18.4 runs on [Zifu’s Windows workstation](workstation.md), `DESKTOP-RBVO7LD` in Research Hall 255B. This PC has 64 GB of RAM and also runs Omniverse. The [collectors on .22](pipeline.md) write to `cidt_db` at `129.174.112.149:5432`. The 2 TB volume labeled Extreme SSD holds the live database. Its data directory is `F:\cidt` and PostgreSQL writes logs to `F:\cidt\log`. The nightly copy lives on .22. For a missing batch, compare the Windows log with the collector log using the same time zone.

## Original five tables
| Table | Purpose | First restore |
| --- | --- | ---: |
| server_inventory | Asset identity and mapping | 176 |
| server_metrics_current | Latest stored observation per IP | 176 |
| server_metrics_history | Five-minute samples | 8,859,488 |
| alert_snapshots | Periodic alert observations | 2,298,850 |
| alert_history | Earlier historical import | 142,443 |

The counts describe the December 5 backup. The older alert history stopped on June 5 in the audited database. For recent alerts use the snapshot table and filter by alert state.

## Which clock are we reading?
The Python writer uses UTC. The history column stores a timestamp without a time zone. Interpret these values as UTC before converting to local time. On December 3, 16:50 UTC was 11:50 Eastern. September's incident occurred during daylight saving time.

## Reading a transition
Compare each observation with the previous one for the same IP, ordered by timestamp and ID. Keep both sides of the transition and calculate the time between them. A missing interval widens uncertainty. The first down sample gives a bound on when monitoring noticed a change.

For a concrete example, see the December 3 recovery timeline in the [change log](changes.md#december-3-2026).

## Alert batch metadata

The December 7 migration adds `alert_collection_batches(captured_at, record_count)`. Each successful poll has a row even when no alerts are returned. `cidt_latest_alert_batch` is a view selecting the newest explicit batch or legacy snapshot timestamp. Neither object changes the historical row counts listed above. New nightly full-database dumps include the batch metadata; the older five-table restore did not test this addition.
