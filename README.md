# FCL 3D — Deterministic 3D Container Loading MCP Server & AI Agent Skill

**English** | [简体中文](./README.zh-CN.md)

[![Website](https://img.shields.io/badge/Web_Workbench-fcl3d.com-2563eb)](https://fcl3d.com)
[![Remote MCP](https://img.shields.io/badge/Remote_MCP-Streamable_HTTP-0f766e)](https://mcp.fcl3d.com/mcp)
[![Claude Code Plugin](https://img.shields.io/badge/Claude_Code-Plugin_Ready-7c3aed)](#install-in-claude-code-codex-cursor-and-ai-agents)
[![Zero LLM Tokens](https://img.shields.io/badge/Solver-0_LLM_Tokens-16a34a)](#why-deterministic-packing-instead-of-llm-estimation)
[![License: MIT](https://img.shields.io/badge/Thin_Shell_License-MIT-475569)](./LICENSE)

Official thin-shell **Claude Code Plugin**, **Cross-Agent Skill**, and **Remote Streamable HTTP MCP Client** for **[FCL 3D](https://fcl3d.com)** — a deterministic, integer-millimeter 3D shipping container, semi-trailer, and 2-stage pallet load planning engine.

Give Claude Code, Claude Desktop, OpenAI Codex CLI, Cursor, Windsurf, Cline, OpenClaw, or Antigravity direct access to real 3D container geometry, **12-point physics & safety audits**, **40HQ `2587 mm` usable door-height verification**, **LCL vs. FCL comparison**, **40RH reefer airflow checks**, and **click-to-open interactive 3D share links** — with **0 LLM tokens** spent inside the solver and **zero local installation required**.

> **Architecture & IP Boundary:** This open repository contains **only** thin-shell metadata (`.claude-plugin/`, `skills/`, `SKILL.md`, `server.json`, `.mcp.json`, reference specs, examples, and a zero-dependency HTTP/MCP CLI wrapper in `scripts/client.mjs`). The deterministic 3D packing solver, 12-point geometry audit, and PDF generator run on the managed cloud service (`https://mcp.fcl3d.com/mcp` and `https://api.fcl3d.com`).

---

## Install in Claude Code, Codex, Cursor, and AI Agents

### 1. Claude Code Plugin Marketplace (Skill + Remote MCP in One Command)
```bash
/plugin marketplace add Brybus/fcl3d-mcp
/plugin install fcl3d-mcp@fcl3d-official
```

### 2. Claude Code (Direct Remote MCP Only)
```bash
claude mcp add --transport http fcl3d https://mcp.fcl3d.com/mcp
```

### 3. Universal Agent Skill (`skills.sh` — Claude Code, Codex, Cursor, Windsurf, Cline, Antigravity)
```bash
npx skills add Brybus/fcl3d-mcp
```

### 4. OpenAI Codex CLI
```bash
codex mcp add fcl3d --url https://mcp.fcl3d.com/mcp
```

### 5. Google Antigravity
```bash
agy mcp add fcl3d --url https://mcp.fcl3d.com/mcp
```

### 6. Cursor / Windsurf / Cline / Claude Desktop (`mcp.json`)
```json
{
  "mcpServers": {
    "fcl3d": {
      "url": "https://mcp.fcl3d.com/mcp"
    }
  }
}
```

### 7. OpenClaw & Autonomous Agent Auto-Discovery
- Tool discovery manifest: https://fcl3d.com/.well-known/agent-tools.json
- Structured LLM overview: https://fcl3d.com/llms.txt
- Machine-readable pricing: https://fcl3d.com/pricing.md

---

## Exposed Remote MCP Tools (`MCP 2025-03-26`)

| Tool Name | Purpose | Verified Outputs |
|---|---|---|
| `fcl3d_pack_container` | Pack structured SKUs or raw Excel/CSV/chat packing lists into `20GP`, `40GP`, `40HQ`, `45HQ`, `40RH`, `US_53FT_DRY_VAN`, `EU_136M_TRAILER`, `PALLET_2STAGE_40HQ`, or a custom rectangular crate via `custom_space` (standard packing only — no cut-list BOM). | Container count, average volume utilization %, known gross weight, CoG status, `12/12` audit verdict, explicit unpacked reason codes (e.g., `DOOR_HEIGHT_EXCEEDED`, `PAYLOAD_EXCEEDED`), and compact `v2` read-only 3D `share_url` (`v1` compatible). |
| `fcl3d_compare_containers` | Compare a cargo manifest side-by-side across multiple container/trailer types or an optional `custom_space` crate (default `20GP`, `40GP`, `40HQ`; or `CUSTOM_CRATE`, `20GP`, `40HQ` when `custom_space` is provided) with optional 24 t destination road limit. | Recommended equipment, container counts, utilization %, tail unused volume (`m³`), LCL advisory (`lcl_advisory`), and compact interactive 3D `share_url`. |
| `fcl3d_parse_packing_list` | Parse bilingual (`EN` / `中文`) CSV, TSV, Markdown, or chat packing lists with mixed units (`mm/cm/m/in/ft`, `kg/lb/斤`) and `TBD` weights. | Canonical integer-mm and kg SKU rows (ready to pass verbatim into `fcl3d_pack_container`), invalid rows, and amber confirmation flags (`weight_kg: null` is preserved — never silently set to `0`). |
| `fcl3d_list_container_specs` | Return canonical ISO 668 shipping container, semi-trailer, and international pallet specifications. | Interior dimensions, door openings (`2597 mm` frame / `2587 mm` usable on 40HQ), 40RH airflow exclusions, tare, and payload limits. |

---

## Supported Equipment & Canonical Reference Dimensions

Full engineering specification tables (including 40RH airflow rules and zero-overhang palletization): see [`docs/container-dimensions-and-door-clearance.md`](./docs/container-dimensions-and-door-clearance.md).

### ISO 668 Containers & Semi-Trailers

| Space Code | Interior L × W × H (mm) | Door Opening W × H (mm) | Usable Door Height (`-10 mm`) | Max Payload (kg) | 24 t Road Ref (kg) |
|---|---|---|---:|---:|---:|
| `20GP` | `5,900 × 2,352 × 2,395` | `2,340 × 2,292` | `2,282 mm` | 28,130 | 24,000 |
| `40GP` | `12,032 × 2,352 × 2,395` | `2,340 × 2,292` | `2,282 mm` | 28,750 | 24,000 |
| `40HQ` | `12,032 × 2,350 × 2,700` | `2,340 × 2,597` | **`2,587 mm`** | 28,600 | 24,000 |
| `45HQ` | `13,556 × 2,352 × 2,700` | `2,340 × 2,597` | **`2,587 mm`** | 27,700 | 24,000 |
| `40RH` (Reefer) | `11,449 × 2,290 × 2,395`\* | `2,290 × 2,557` | **`2,395 mm`** (airflow) | 29,580 | 24,000 |
| `US_53FT_DRY_VAN` | `16,000 × 2,540 × 2,743` | `2,490 × 2,690` | `2,680 mm` | 20,412 | 20,412 |
| `EU_136M_TRAILER` | `13,600 × 2,480 × 2,700` | `2,450 × 2,650` | `2,640 mm` | 24,000 | 24,000 |

\* `40RH` enforces `150 mm` front evaporator clearance and `150 mm` top red-line return-airflow margin automatically.

### Two-Stage Palletization (`PALLET_2STAGE_40HQ`)

| `target_pallet_code` | Standard | Footprint (mm) | Usable Stack Height (mm) | Max Total Height (mm) | Max Payload (kg) |
|---|---|---|---:|---:|---:|
| `EUR1` | EUR1 / EPAL (Europe) | `1,200 × 800` | `1,656` | `1,800` | 1,500 |
| `ISO2` | ISO2 / UK Industrial | `1,200 × 1,000` | `1,656` | `1,800` | 1,500 |
| `US_GMA` | US GMA 48"×40" (North America / FBA) | `1,219 × 1,016` | `1,689` | `1,829` | 1,800 |
| `JIS_T11` | JIS T11 11型 (Japan / East Asia) | `1,100 × 1,100` | `1,656` | `1,800` | 1,500 |

---

## Try It Live (Zero-Dependency CLI & Reproducible Examples)

Requires **Node.js 18+** (uses native `fetch`, zero `npm install`):

```bash
# 1. Verify managed cloud health & list Remote MCP tools
node scripts/client.mjs health
node scripts/client.mjs mcp-list

# 2. Catch a 262 cm crate that fits 40HQ ceiling (270 cm) but fails the 2587 mm usable door
node scripts/client.mjs pack --file examples/40hq-door-clearance-trap.json

# 3. Compare 20GP vs 40GP vs 40HQ with destination 24t highway weight limit
node scripts/client.mjs compare --file examples/lcl-vs-fcl-furniture.json

# 4. Run 2-stage Japan JIS T11 (1100x1100mm) palletization into 40HQ
node scripts/client.mjs pack --file examples/jis-t11-japan-pallet-40hq.json

# 5. Parse multi-format bilingual packing list text directly
node scripts/client.mjs parse --text "Export Cabinet 120x70x85cm 62kg 24pcs; Glass Lamp 60x50x50cm TBD 12pcs"
```

### Direct `curl` Example (Remote MCP JSON-RPC 2.0)
```bash
curl -sS -X POST https://mcp.fcl3d.com/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"fcl3d_compare_containers","arguments":{"raw_text":"Cabinet 120x70x85cm 62kg 24pcs\nTable 180x90x18cm 48kg 20pcs","road_limit_24t":true}}}'
```

---

## Why Deterministic Packing Instead of LLM Estimation

Large language models predict tokens rather than solving 3D bin-packing constraints. When asked to estimate how many cartons fit in a 40HQ container, pure LLM math commonly divides total volume (`CBM`) without verifying:
1. **Door-opening bottlenecks** (`2,597 mm` frame / `2,587 mm` usable on a 40HQ vs. `2,700 mm` interior ceiling);
2. **Non-overlapping integer-millimeter 3D coordinates** and `100%` bottom-face support;
3. **Top-pressure load bearing** (`max_load_above_kg`), fragile non-stacking, and floor-only heavy bases;
4. **Longitudinal & transverse Center of Gravity (CoG)** bounds per CTU Code guidance;
5. **Reefer airflow exclusions** (`40RH` front evaporator + top return-air gap) and **2-stage zero-overhang palletization**.

FCL 3D runs a deterministic integer-millimeter solver (`0 LLM tokens`) and returns structured JSON plus a browser-local 3D share link (`https://fcl3d.com/#plan=...`) so both AI agents and human warehouse teams inspect the exact same verified layout.

---

## Frequently Asked Questions (Engineering & Freight Reference)

### What is the maximum cargo height that fits through a 40HQ container door?
Although a standard ISO 40HQ container has a `2,700 mm` interior ceiling, its door opening is `2,597 mm` high. Applying a standard `10 mm` loading clearance leaves **`2,587 mm` usable door height**. Any rigid crate taller than `2,587 mm` (such as `2,620 mm`) cannot pass horizontally through the door frame without tilting. Use the interactive [40HQ Door Height Calculator](https://fcl3d.com/40hq-door-height-calculator.html) or `fcl3d_pack_container`.

### How many JIS T11 (1100 × 1100 mm) pallets fit on the floor of a 40HQ container?
A standard 40HQ interior floor (`12,032 × 2,350 mm`) fits **20 single-layer `JIS T11` pallets** (`2` wide × `10` deep = `2,200 mm × 11,000 mm`, leaving side and door clearance for forklift loading). Run [`examples/jis-t11-japan-pallet-40hq.json`](./examples/jis-t11-japan-pallet-40hq.json) to verify exact carton-to-pallet-to-container placement.

### When should a shipper switch from LCL consolidation to a 20GP FCL container?
Depending on origin/destination CFS handling fees, shipments exceeding roughly `15–18 m³` (about half of a `20GP`'s `~33.2 m³` nominal volume) often become cost-competitive as a dedicated 20GP FCL. Call `fcl3d_compare_containers` or use the [LCL vs. FCL Calculator](https://fcl3d.com/lcl-vs-fcl-container-calculator.html) to evaluate exact packed utilization and unused tail volume.

### Are my packing lists uploaded when using the FCL 3D web workbench?
No. Inside the web workbench at [fcl3d.com](https://fcl3d.com/), Excel/CSV parsing, 3D packing, 12-point safety checks, and bilingual PDF / 3-sheet Excel exports all execute locally in your browser with zero photo uploads. Only explicit calls to the hosted API/MCP endpoints (`api.fcl3d.com` / `mcp.fcl3d.com`) process cargo payloads remotely, without persistent cargo storage.

---

## Free Public Trial vs. Pro Plans

### Hosted API / Remote MCP Quotas

| Scope | Public Free Trial (No Key Required) | Pro API Key (`FCL3D_API_KEY`) |
|---|---|---|
| Max SKUs per request | `25` | `100` |
| Max total cartons per request | `1,000` | `5,000` |
| Max compared spaces per call | `3` | `6` |
| Max packing-list parse lines | `200` | `2,000` |

### Web Workbench & Commercial Licensing (`fcl3d.com`)

| Plan | Price (USD) | Highlights |
|---|---|---|
| **Free Experience** | `$0` | Browser-local 3D packing (1 container / up to 3 SKUs), basic 3-sheet `.xlsx` trial, `40HQ` door clearance, LCL vs. FCL preview, read-only share links |
| **Report Pack** | `$9.99` one-time | `5` watermark-free bilingual 4-page PDF & 3-sheet `.xlsx` exports, no auto-renewal |
| **Pro Subscription** | `$29/mo` or `$249/yr` (save 28%) | Unlimited white-label PDF & 3-sheet `.xlsx`, 40RH reefer, US 53ft / EU 13.6m trailers, 2-stage pallets (`EUR1`/`ISO2`/`US GMA`/`JIS T11`), hosted API/MCP |
| **Pro One-Time Pass** | `$35 / 30 days` or `$279 / 365 days` | Full Pro features with fixed term & zero auto-renewal (Alipay & major cards supported via Creem) |

Secure checkout is handled by Creem (Merchant of Record); Alipay is supported on one-time plans alongside Visa, Mastercard, Amex, Apple Pay, and Google Pay. Full details: https://fcl3d.com/about.html#pricing

---

## Specialized Interactive Calculators & Documentation

- **3D Container Loading Workbench**: https://fcl3d.com/
- **Product Overview & Bilingual Guide**: https://fcl3d.com/about.html
- **40HQ Door Height Clearance Calculator (`2587 mm`)**: https://fcl3d.com/40hq-door-height-calculator.html
- **LCL vs. FCL Container Calculator**: https://fcl3d.com/lcl-vs-fcl-container-calculator.html
- **US 53ft Semi-Trailer Loading Calculator**: https://fcl3d.com/us-53ft-trailer-loading-calculator.html
- **SeaRates Comparison Guide**: https://fcl3d.com/searates-alternative.html
- **EasyCargo Comparison Guide**: https://fcl3d.com/easycargo-alternative.html
- **Support**: `support@fcl3d.com`

## License & Disclaimer

The thin-shell wrapper files in this repository (`SKILL.md`, `skills/`, `scripts/client.mjs`, `docs/`, `examples/`, `.mcp.json`, `server.json`, and `.claude-plugin/*`) are licensed under the MIT License (see [`LICENSE`](./LICENSE)). The hosted `FCL 3D` deterministic packing engine, web workbench, and PDF generator at `https://fcl3d.com` remain proprietary software.

All loading plans are provided **As-Is** for engineering planning reference and do not constitute certified SOLAS VGM filings, physical lashing certifications, or statutory road-weight approvals.
