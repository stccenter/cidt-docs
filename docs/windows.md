# Windows updates

Windows restarted the workstation on December 8. Both database feeds covered the day. We checked the display again after the December 10 upgrade.

## Dec 8 · Restart

Yahya had closed the Chrome Remote Desktop tab earlier, around midnight or 1 a.m., after work on the live asset snapshot. He later went to the workstation site for an unrelated reason and found Zifu's workstation at the Windows sign-in screen. After signing in around 4:30 p.m., he found Omniverse and the open terminals closed. The tab closure was a disconnect; the Windows logs establish that the PC rebooted later that morning.

At **7:29:09 a.m. Eastern**, System event 1074 records `MoUsoCoreWorker.exe` (Windows Update) initiating a planned restart. Windows reported its last boot at **7:29:33 a.m. Eastern**. This is separate from the **December 7, 11:32:03 a.m.** event, which records `StartMenuExperienceHost.exe` initiating a restart on behalf of `the Windows workstation\Omniverse`, reason “Other (Unplanned),” and aligns with Yahya's in-person restart during the memory investigation. The December 8 event does not name the specific update or explain why it was scheduled at 7:29 a.m.

### Dec 9 · Batch audit

From the workstation's PostgreSQL 18 `psql` session, two read-only queries checked five-minute intervals across the full Eastern calendar day Dec 8 (UTC range `2026-12-08 05:00` through, but not including, `2026-12-09 05:00`). `date_bin` grouped the collector's UTC timestamps into expected five-minute buckets.

| Feed | Expected | Observed | Missing | Other check |
| --- | ---: | ---: | ---: | --- |
| Metrics history | 288 batches | 288 | 0 | Every batch had 176 rows and 176 distinct hosts; 0 incomplete batches. |
| Alert snapshots | 288 markers | 288 | 0 | 0 duplicate markers; every marker's record count matched stored snapshots; 13,248 alert rows across the day. |

This verifies a complete five-minute database record for each expected interval on Dec 8, including the restart period. It does **not** mean PostgreSQL accepted writes during the shutdown/boot seconds: a brief interruption could occur within an interval. The audit did not inspect PostgreSQL startup logs or collector execution logs, so it cannot give the exact time the database became available or establish whether a scheduled attempt briefly failed and retried. It also does not archive every ten-second Prometheus scrape or prove the validity of every metric value. The 4:30 p.m. login time is Yahya's recollection, not a Windows log timestamp.

Database collection and scene availability are separate. The Windows restart closed Omniverse and its bridge process; the Dec 8 database audit does not verify when the bridge was restarted or when the scene resumed updates. The restart event still does not identify the specific Windows update. The suspected retained-handle cause of the earlier memory buildup remains unconfirmed.

## Dec 9 · Memory

At about **1:42 a.m. Eastern**, Yahya shared a Task Manager screenshot with Omniverse and `NamedScene_v4.usd` open. He had not started the bridge or run a status-daemon command. The December 9 summary recorded 27.9 of 63.9 GB in use (44%). The detailed Memory panel showed a slightly different figure of 27.8 GB.

| Reading | Value |
| --- | ---: |
| In use (compressed) | 27.8 GB (5.6 GB) |
| Available | 36.0 GB |
| Committed | 49.0 / 90.9 GB |
| Cached | 35.8 GB |
| Paged pool | 2.3 GB |
| Non-paged pool | 1,018 MB |
| GPU | 90%, 64 °C |

This single checkpoint is far below the earlier ~18.6 GB non-paged-pool reading. It does not establish a trend or the cause of the prior buildup. Since the bridge and daemon were not started, the open scene is not evidence of current telemetry reaching the display.

Windows Update Settings, photographed at about **1:41 a.m.**, showed a restart pending for **2026-12 .NET Framework Security Update (KB5137282)** and an install error `0x8024a217` for **Windows 11, version 25H2**. Update History at that point showed a failed 25H2 installation on Dec 8 with error `0xc190020e`; it also listed the **2026-10 .NET Framework Security Update (KB5127690)** as successfully installed Dec 7.

A later Update History screenshot shows **Windows 11, version 25H2 failed on both Dec 8 and Dec 9**, with error `0xc190020e` on each attempt. It also shows **KB5137282 successfully installed on Dec 9**, resolving the earlier pending-restart status. In the accompanying Windows 11 Setup screen, the 25H2 upgrade says it needs **4.31 GB freed on C:** before continuing. Microsoft maps `0xc190020e` to `MOSETUP_E_INSTALLDISKSPACE_BLOCK`: the system lacks the disk space required to install the upgrade ([Microsoft error-code reference](https://learn.microsoft.com/en-us/troubleshoot/windows-client/setup-upgrade-and-drivers/windows-10-upgrade-resolution-procedures)).

This is strong evidence that the Dec 8 restart was associated with the 25H2 feature-update attempt, which then failed for insufficient C: space. The timing and failure match, and Windows Update initiated the restart. However, event 1074 does not identify the specific package, and Update History provides only the calendar date, so the exact relationship is not proven. The earlier pending .NET restart was later completed; it should not be presented as the likely cause of the 25H2 failure.

![Windows 11 Setup asking for 4.31 GB to be freed on C: before the feature update](assets/windows-25h2-space-requirement.png)

### Dec 9 · Disk cleanup

The feature-update setup initially required 4.31 GB free on C:. After removing Recycle Bin contents and reviewing Disk Cleanup, the user inspected the Omniverse profile's temporary directory. A read-only scan found 285 files older than two days, totaling 10.7 GB. The user deleted those files with PowerShell; files Windows could not remove were skipped. `Get-PSDrive C` then reported **26.23 GB free**. This confirms reclaimed space, not that every deleted item was disposable application cache or that the update succeeded.

Setup then displayed **“Requirements Complete! Press Next”**. After Next was selected, it showed **“Almost ready”**, saying it needed to do a few more things and would provide instructions when finished. The space check passed. Update History confirmed installation the following day.

## Dec 10 · Windows 11 25H2

Yahya reports that he restarted the workstation after freeing space. Windows Update now says **“You're up to date”**; Update History lists **Windows 11, version 25H2 — Successfully installed on 12/10/2026**. The screenshot also shows the previously pending **KB5137282** successfully installed on Dec 9. This confirms the feature-update installation completed. The screenshots do not establish the precise restart time or Windows build number.

![Update History confirms Windows 11 version 25H2 installed on Dec 10](assets/windows-25h2-installed-dec10.png)

### Dec 10 · Scene updates

After the update, PowerShell showed `postgresql-x64-18` running. The latest metrics and alert rows returned by PostgreSQL were `2026-12-10 19:50:02.008099` UTC and `2026-12-10 19:50:01.879068` UTC (about 2:50 p.m. EST). `Get-ComputerInfo` labeled the system “Windows 10 Education” with version `2009`, but the subsequent About Windows dialog confirmed **Windows 11 Education, version 25H2, OS build 26200.10248**. The GUI confirmation resolves the conflicting product/version label; build 26200.10248 is the observed build.

At about **3:42 p.m. local time**, the Omniverse Script Editor showed the bridge listening on `[address withheld]`. A one-time daemon run returned:

```text
[15:42:40] 106 nodes (0 stale/unknown) -> changed 123, cleared 0, unchanged 89
```

The scene's CIDT status panel showed **RECENT DATA**, **0 nodes stale/unknown**, **0 unmatched**, and a last update 14 seconds earlier. Together these checks verify that, at this checkpoint, PostgreSQL was running, the bridge accepted the daemon update, and the scene reader displayed fresh mapped state. This is a post-update recovery checkpoint, not proof of uninterrupted operation or a long-term trend.
