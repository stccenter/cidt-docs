# Startup and STC handoff

**Primary maintainer: Yahya Masri.** A backup maintainer and infrastructure escalation contact have not been assigned. Yahya supplied the maintainer name; organization recovery access, workstation administrative access and another operator's access still need an explicit handoff.

## Start the workstation display

In PowerShell on Zifu's PC:

```powershell
cd C:\Users\Omniverse\Documents\kit-app-template
.\_build\windows-x86_64\release\stc.datacenter.kit.bat
```

Open `D:\DCDT\CAD_files\NamedScene_v4.usd`. Through **Developer → Script Editor**, open and run `D:\DCDT\cidt\mcp_files\kit_scripts\HTTPthreading.py`. Then in PowerShell:

```powershell
cd D:\DCDT\cidt\mcp_files
python status_daemon.py --once
python status_daemon.py
```

Run one daemon. Keep its terminal and Omniverse open. The bridge listens on `100.69.92.1:8811`; this is separate from Kit's configured HTTP transport port 8111. No automatic workstation startup service has been verified.

## Start or test MCP

An MCP client launches the server as a subprocess using stdio:

```powershell
cd D:\DCDT\cidt
python mcp_files/server.py
```

The server waits for MCP messages; this command is not an interactive chatbot. For the model-independent check:

```powershell
python testing_files/mcp_readonly_smoke.py 10.192.20.106
```

All four reported checks passed on the workstation. Model hosting is separate; the previous LM Studio setup used Victor's MacBook. An STC-owned model deployment has not yet been selected.

## Dependencies and configuration

| Component | Established environment/configuration |
| --- | --- |
| Collectors on .22 | `/root/anaconda3/bin/python3`; observed Python 3.9.7, requests 2.26.0, psycopg2 2.9.10 |
| Workstation daemon/MCP | Python 3.11 appeared in earlier workstation output; the audit confirmed Python 3.11.9, MCP 1.28.1, psycopg2-binary 2.9.12 and python-dotenv 1.2.2. requests was not installed in that interpreter. The repository requirements file is available but a clean installation has not been reproduced. |
| Kit | Existing custom My Data Center app and its bundled Python/USD environment; exact Kit build and extension dependency inventory remain to be captured. |
| PostgreSQL | Windows PostgreSQL 18.4; `cidt_db`, data `F:\cidt`, logs `F:\cidt\log`, endpoint `129.174.112.149:5432` |
| Reader environment | `CIDT_DB_HOST`, `CIDT_DB_PORT`, `CIDT_DB_NAME`, `CIDT_DB_USER`, `CIDT_DB_PASSWORD`; use a read-only database role. Keep local `.env` files untracked. |
| Scene environment | `CIDT_BRIDGE_URL`, `CIDT_STATUS_INTERVAL_SECONDS` (15), `CIDT_STATUS_MAX_AGE_SECONDS` (900), `CIDT_GLOW_POWER` (15), `CIDT_GLOW_ALERT` (60) |
| Collector environment | Live scripts retain local configuration. The STC source copies require the CIDT_DB_* environment variables and a writer role before deployment. |

The collectors are already scheduled by root cron every five minutes. Their paths are `/root/cidt_etl.py` and `/root/cidt_alerts_etl.py`; inspect their logs rather than starting extra production runs.

## What STC controls, and what still needs verification

| Artifact | Status |
| --- | --- |
| Runtime repository | `stccenter/cidt` is private; authenticated account has admin access. Bridge, daemon, MCP and test code are tracked. |
| Documentation repository | `stccenter/cidt-docs` is public and deploys to Vercel. Hosting is under Yahya's Vercel project. |
| Deployed collectors | Source copies are preserved in private `ops/collectors`, with credentials replaced by environment lookups and deployed/exported hashes recorded. Live cron does not yet deploy from this checkout. |
| Repository CAD copies | `context_Files/NamedScene_v4.usd` and `Cluster.usd` are tracked. The live main scene differs from the older copy; Cluster matches. All nine supplied live USD layers are now preserved under deployment/workstation/CAD in the private repo. Two external textures and NVIDIA material libraries remain outside the bundle. |
| Custom Kit application | Lives under `C:\Users\Omniverse\Documents\kit-app-template`; the supplied app configuration and STC extension are now preserved under deployment/workstation/Kit in the private repo. Template revision and release VERSION are recorded below; the resolved SDK and extension lock still need capture. |
| Database recovery | Backups are on .22; one earlier isolated restore passed. Restored application permissions and recovery by a second operator remain untested. |

Having the repositories does not yet guarantee that a fresh machine can reproduce the installation.

## Run the two scene tests and file audit

Stop the daemon with Ctrl+C; leave Omniverse and the bridge open. Do not interact with or save the stage during the test.

```powershell
cd D:\DCDT\cidt
git pull --ff-only
python testing_files/workstation_acceptance.py
python ops/audit_workstation.py
```

The first command applies expired input to one node in memory, without changing PostgreSQL or pausing collectors. It holds that state for eight seconds, then creates and resets a temporary annotation through MCP. The runner restores and verifies the original scene snapshot in a finally block. A lease pauses competing bridge writers and the status panel's background refresh. The workstation test passed: two lights changed, the MCP marker appeared and reset, and exact snapshot restoration returned no mismatches. Yahya confirmed violet lights returned to normal.

The audit reports hashes and package versions, without reading out configuration contents. It compares the two top-level CAD files with their repository copies. For loaded layer references, run `ops/audit_kit_assets.py` inside the Script Editor. This does not establish that every texture or unloaded payload is available.

Afterward restart live updates:

```powershell
cd D:\DCDT\cidt\mcp_files
python status_daemon.py
```

Before developing a new agent environment, use these results to close the remaining asset and deployment gaps and decide what the existing benchmark harness can reuse. No new agent platform has been selected.

## December 8 bundle review

All 29 source checksums in the supplied ZIP matched. The private repository preserves 27 original files; two generated Python cache files were excluded. The nine USD layers decoded successfully, all supplied Python source compiled, and the extension TOML parsed. Original vendor notices remain intact. This is source preservation, not a clean-install validation.

The main scene has eight relative model references, all included. It also points to `CarLight_512x256.hdr` and `ov_uv_grids_basecolor_1024.png` through absolute paths in the workstation's Kit cache. Those textures were not supplied. `OmniPBR.mdl` and `nvidia/support_definitions.mdl` depend on the NVIDIA material environment. The custom `.kit` file has a duplicate `omni.kit.window.material_graph` dependency that strict TOML parsing rejects; it was preserved unchanged rather than edited in the original snapshot.

The template revision and release VERSION were subsequently checked below. A portable working copy and a clean-workstation restore remain untested. The current scene and running services were not changed by the import.

## December 8 build and texture check

Yahya ran read-only checks on the workstation. The template checkout returned:

```text
216e9253d827ecbefbd24e3d0fcc5251017b22c1
```

`_build/windows-x86_64/release/VERSION` returned:

```text
107.3+main.0.216e9253.local
```

This identifies the template commit and app release label; it is not a complete resolved Kit SDK/extension inventory. Git required a command-scoped safe.directory exception because the checkout is owned by Administrators rather than the current user. No persistent Git trust setting was changed.

Both referenced texture paths returned False from Test-Path. A recursive extension-cache search returned no matching filenames. Because that search suppressed filesystem errors, this establishes that no matches were reported, not that every directory was readable. The missing paths affect environment lighting and the grid material; they do not invalidate the completed database, LED and MCP checks.

## Proposed portable-scene plan

**Status: deferred at Yahya's request on December 8.** The plan remains a reference; texture replacement, build cleanup and portability work are not the current task.

1. **Preserve the baseline.** Keep deployment/workstation unchanged, including its hashes. Create a separate working scene and build configuration for portability changes.
2. **Make visual dependencies explicit.** Replace the missing HDR lighting with a documented texture-free lighting setup, and replace the missing grid texture with a simple neutral material unless the original assets can be recovered. Treat this as an intentional visual change, not an equivalent reproduction. Preserve geometry, transforms, node paths and status LED materials.
3. **Resolve the build.** Capture the Kit SDK version, extension lock and template build configuration. Remove the duplicate dependency only in the working configuration. Retain required NVIDIA libraries and their notices; do not claim the result is independent of Kit.
4. **Check portability.** Resolve all model paths relative to the working package, enumerate remaining material dependencies and compare node paths and transforms against the baseline. Open the working copy from a different directory on the workstation before attempting a clean-machine build.
5. **Repeat acceptance.** Verify 106 mapped nodes, zero unexpected unmatched paths, visible stale-state recovery, and MCP annotation/reset with exact restoration. Compare rendering explicitly, because the replacement environment will look different. Adopt the working copy only after these checks pass.
6. **Scope the agent environment.** Review the existing benchmark code before building another harness. Start with deterministic fixtures and model-independent assertions, then add an STC-controlled model runner and tasks that distinguish reachability, alert severity, missing data and stale data. Record tool traces, correctness, latency and restoration outcomes. Select hosting and benchmark scope separately with the team.

The current priority is understanding and reusing the [existing evaluation runners](research.md#what-the-existing-benchmark-contains). The running scene and collectors remain in use. No new agent platform has been selected.
