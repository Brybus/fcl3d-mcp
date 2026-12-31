---
name: fcl3d-mcp
description: Deterministic 3D shipping container, semi-trailer, and 2-stage pallet load planning via FCL 3D Remote MCP / REST API (20GP/40GP/40HQ/45HQ/40RH, US 53ft, EU 13.6m, EUR1/ISO2/US GMA/JIS T11). Use whenever calculating container counts, checking 40HQ 2587mm usable door clearance, comparing LCL vs FCL, parsing bilingual Excel/CSV/chat packing lists, or auditing center-of-gravity and payload limits.
---

# FCL 3D — Official Remote MCP & CLI Skill

Use this skill whenever a user asks to calculate container loading plans, compare `20GP` / `40GP` / `40HQ` / `45HQ` / `40RH` / `US 53ft` / `EU 13.6m` equipment, plan 2-stage palletization (`EUR1` / `ISO2` / `US_GMA` / `JIS_T11`), evaluate LCL vs FCL break-even, check 40HQ door-height clearance (`2597 mm` frame / `2587 mm` usable), or clean a bilingual Excel/CSV/chat packing list into canonical millimeter and kilogram rows.

## Golden Rules

1. **Always call the deterministic remote engine** — never estimate container counts, CBM utilization, door clearances, or center-of-gravity percentages by mental math.
2. **Use Remote MCP first** (`https://mcp.fcl3d.com/mcp`) if mounted in the host client; otherwise call `scripts/client.mjs` (which forwards strictly to `https://api.fcl3d.com`).
3. **Never silently zero unknown weights** — when `fcl3d_parse_packing_list` returns amber confirmation rows (`yellow_confirm_count > 0` or `weight_kg: null`), explicitly highlight them to the user and note whether `cog_verifiable` is `false`.
4. **Always surface explicit safety intercepts and share links** — if `unpacked` contains `DOOR_HEIGHT_EXCEEDED`, `PAYLOAD_EXCEEDED`, or `ROAD_LIMIT_24T`, state the exact millimeter or kilogram reason clearly, and include the returned `share_url` (`https://fcl3d.com/#plan=...`) so the user can inspect bay-by-bay 3D visuals and export bilingual EN+中文 / ISO-780 PDFs and 3-sheet `.xlsx` workbooks locally.

## Tool Routing

- **Raw text / Excel / CSV paste with mixed units (`in/lb`, `cm/mm`, `斤`, `TBD`)**
  1. Call `fcl3d_parse_packing_list` to normalize units and check `yellow_confirm_count`.
  2. Pass normalized `items` (or `raw_text`) to `fcl3d_compare_containers` or `fcl3d_pack_container`.
- **"Which container fits best?" / "Should I book LCL or 20GP/40HQ?"**
  - Call `fcl3d_compare_containers` (optionally set `road_limit_24t: true` for destination highway compliance).
  - Report recommended equipment, container count, volume utilization %, tail clearance, LCL advisory (`lcl_advisory`), and clickable `share_url`.
- **Specific equipment or custom crate check (40HQ door height, 40RH reefer airflow, US 53ft / EU 13.6m trailer, 2-stage EUR1/ISO2/US GMA/JIS T11 palletization, or custom wooden crate)**
  - Call `fcl3d_pack_container` with `space` set to `20GP | 40GP | 40HQ | 45HQ | 40RH | US_53FT_DRY_VAN | EU_136M_TRAILER | PALLET_2STAGE_40HQ` (or omit `space` / set `CUSTOM_CRATE` and pass `custom_space: { length_mm, width_mm, height_mm, max_payload_kg, door_width_mm?, door_height_mm?, tare_kg?, name? }` — standard packing only, no cut-list BOM) and `objective` set to `volume_first | stability_first | weight_balance_first | min_containers | lifo_first`.
  - Input validation runs before tier-limit checks and rejects unrecognized keys with field-level suggestions. Items returned by `fcl3d_parse_packing_list` can be passed verbatim to `fcl3d_pack_container` and `fcl3d_compare_containers`.
- **Reference dimensions / payload limits lookup**
  - Call `fcl3d_list_container_specs` (`category`: `all | containers | trailers | pallets`).

## Thin CLI Fallback (When MCP Is Not Mounted)

```bash
node scripts/client.mjs compare --text "<raw packing list>" --lang en
node scripts/client.mjs pack --space 40HQ --text "<raw packing list>" --road-limit-24t
node scripts/client.mjs specs --category all
```

Optional environment variables:
- `FCL3D_API_KEY`: Pro API key for higher request limits (`100 SKUs / 5,000 cartons`).
- `FCL3D_API_BASE`: Defaults to `https://api.fcl3d.com`.
- `FCL3D_MCP_URL`: Defaults to `https://mcp.fcl3d.com/mcp`.

## Output Presentation Template

Present results concisely with verified numbers from the API response:
1. **Recommendation & Fulfillment**: Space type, container count, packed/total cartons, volume utilization %, and known gross weight.
2. **Safety & Clearance Audit**: `audit_passed` (`12/12`), door-clearance checks (`2587 mm` usable on 40HQ), CoG verifiability, and any `unpacked` reasons.
3. **Interactive 3D Verification Link**: Provide the exact `share_url` from the response for 3D inspection, bay-by-bay review, and bilingual PDF / 3-sheet Excel export.
4. **Scope Note**: Note that results are As-Is engineering planning references (not certified SOLAS VGM filings).
