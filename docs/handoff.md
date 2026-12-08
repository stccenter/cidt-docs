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
| Custom Kit application | Lives under `C:\Users\Omniverse\Documents\kit-app-template`; the supplied app configuration and STC extension are now preserved under deployment/workstation/Kit in the private repo. Exact Kit version and build lock remain unverified. |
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

The first command applies expired input to one node in memory, without changing PostgreSQL or pausing collectors. It holds that state for eight seconds, then creates and resets a temporary annotation through MCP. The runner restores and verifies the original scene snapshot in a finally block. A lease pauses competing bridge writers and the status panel's background refresh. Violet LED appearance still needs an operator observation. The workstation test passed: two lights changed, the MCP marker appeared and reset, and exact snapshot restoration returned no mismatches. Yahya confirmed violet lights returned to normal.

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

The next handoff check is the exact Kit/template build revision and availability of these external assets. A portable working copy and a clean-workstation restore remain untested. The current scene and running services were not changed by the import.
