---
name: fcl3d-container-loading
description: Deterministic 3D shipping container, semi-trailer, and 2-stage pallet load planning via FCL 3D Remote MCP / REST API (20GP/40GP/40HQ/45HQ/40RH, US 53ft, EU 13.6m, EUR1/ISO2/US GMA/JIS T11). Use whenever calculating container counts, checking 40HQ 2587mm usable door clearance, comparing LCL vs FCL, parsing bilingual Excel/CSV/chat packing lists, or auditing center-of-gravity and payload limits.
---

# FCL 3D — Deterministic 3D Container & Pallet Loading Skill

Use this skill whenever a user asks to calculate container loading plans, check how many cartons or pallets fit inside a `20GP`, `40GP`, `40HQ`, `45HQ`, `40RH` reefer, `US 53ft Dry Van`, or `EU 13.6m` semi-trailer, compare LCL vs FCL break-even, verify 40HQ usable door height (`2597 mm` frame / `2587 mm` usable with `10 mm` door margin), plan 2-stage palletization (`EUR1`, `ISO2`, `US_GMA`, `JIS_T11`), or normalize a bilingual (`EN` / `中文`) packing list with mixed units (`mm/cm/m/in/ft`, `kg/lb/斤`, `TBD` weights).

## Golden Rules

1. **Always call the deterministic remote engine** — never estimate container counts, CBM utilization, door clearances, pallet counts, or center-of-gravity offsets by mental math.
2. **Use Remote MCP first** (`https://mcp.fcl3d.com/mcp`) when mounted in the host client; otherwise run `scripts/client.mjs` (zero dependencies, forwards strictly to `https://api.fcl3d.com` and `https://mcp.fcl3d.com/mcp`).
3. **Never silently zero unknown weights** — when `fcl3d_parse_packing_list` returns amber confirmation rows (`yellow_confirm_count > 0` or `weight_kg: null`), explicitly highlight them and note whether `cog_verifiable` is `false`.
4. **Always surface explicit safety intercepts and interactive 3D share links** — if `unpacked` contains `DOOR_HEIGHT_EXCEEDED`, `PAYLOAD_EXCEEDED`, or `ROAD_LIMIT_24T`, state the exact millimeter or kilogram reason clearly, and include the returned `share_url` (`https://fcl3d.com/#plan=...`) so the user can inspect bay-by-bay 3D visuals and export bilingual EN+中文 / ISO-780 PDFs and 3-sheet Excel workbooks locally in their browser.

## Tool Routing

- **Raw text / Excel / CSV / WeChat packing list with mixed units (`in/lb`, `cm/mm`, `斤`, `TBD`)**
  1. Call `fcl3d_parse_packing_list` to normalize into integer-mm & kg rows and inspect `yellow_confirm_count`.
  2. Pass normalized `items` (or `raw_text`) to `fcl3d_compare_containers` or `fcl3d_pack_container`.
- **"Which container fits best?" / "LCL vs 20GP / 40HQ?"**
  - Call `fcl3d_compare_containers` (default spaces `["20GP", "40GP", "40HQ"]`; set `road_limit_24t: true` when destination highway weight cap applies).
  - Report recommended space, container count, volume utilization %, tail unused volume, LCL advisory (`lcl_advisory`), and clickable `share_url`.
- **Specific container, reefer, trailer, or 2-stage pallet plan**
  - Call `fcl3d_pack_container` with `space` set to one of:
    `20GP | 40GP | 40HQ | 45HQ | 40RH | US_53FT_DRY_VAN | EU_136M_TRAILER | PALLET_2STAGE_40HQ`.
  - Supported `objective` values: `volume_first` (default), `stability_first`, `weight_balance_first`, `min_containers`, `lifo_first`.
  - For 2-stage palletization (`PALLET_2STAGE_40HQ`), set `target_pallet_code` per SKU (`EUR1`, `ISO2`, `US_GMA`, or `JIS_T11`).
- **Equipment reference specs lookup**
  - Call `fcl3d_list_container_specs` (`category`: `all | containers | trailers | pallets`).

## Thin CLI Fallback (When MCP Is Not Mounted)

```bash
node scripts/client.mjs compare --text "Cabinet 120x80x70cm 45kg 60pcs" --road-limit-24t --lang en
node scripts/client.mjs pack --space 40HQ --file examples/40hq-door-clearance-trap.json
node scripts/client.mjs specs --category all
```

Optional environment variables:
- `FCL3D_API_KEY`: Optional Pro API key (`100 SKUs / 5,000 cartons`; public free trial works with zero key up to `25 SKUs / 1,000 cartons`).
- `FCL3D_API_BASE`: Defaults to `https://api.fcl3d.com`.
- `FCL3D_MCP_URL`: Defaults to `https://mcp.fcl3d.com/mcp`.

## Output Presentation Template

Present verified metrics directly from the API / MCP response:
1. **Recommendation & Fulfillment**: Equipment type, container count, packed vs requested cartons, average volume utilization %, and known gross weight.
2. **12-Point Physics & Clearance Audit**: `audit_passed`, usable door clearance (`2587 mm` on 40HQ), 40RH airflow exclusions (`11449 × 2290 × 2395 mm`), CoG verifiability, and any explicit `unpacked` reason codes.
3. **Interactive 3D Share Link**: Provide the exact `share_url` from the response so the user can review 3D bay-by-bay steps and export bilingual PDF or 3-sheet `.xlsx` locally.
4. **Scope Note**: Note that outputs are As-Is engineering planning references (not certified SOLAS VGM or statutory road-weight filings).
