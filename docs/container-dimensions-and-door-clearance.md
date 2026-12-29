# ISO 668 Shipping Containers, Semi-Trailers & Global Pallet Dimensions Reference

Canonical engineering reference dimensions used by **[FCL 3D](https://fcl3d.com)** (`https://mcp.fcl3d.com/mcp` and `https://api.fcl3d.com`). All figures are derived from public ISO 668, EPAL, GMA, and JIS T11 standards.

> **Important Planning Note:** Real containers and trailers vary slightly by manufacturer and repair history. Always verify the booked unit's CSC safety approval plate, actual door opening, certified scale weight (SOLAS VGM), and destination road-weight regulations before loading.

---

## 1. ISO 668 Shipping Containers (Interior vs. Usable Door Clearance)

By default, FCL 3D enforces a **`10 mm` door-frame safety margin** on top of the nominal door opening (`usable_door_height = door_height_mm - 10 mm`) to protect against top-rail scraping during forklift or manual stuffing.

| Container | Interior L × W × H (mm) | Door Opening W × H (mm) | Usable Door Height (`-10 mm`) | Tare Weight (kg) | Max Payload (kg) | 24 t Road Reference (kg) |
|---|---|---|---|---:|---:|---:|
| **20GP** (20' Dry) | `5,900 × 2,352 × 2,395` | `2,340 × 2,292` | **`2,282 mm`** | 2,200 | 28,130 | 24,000 |
| **40GP** (40' Dry) | `12,032 × 2,352 × 2,395` | `2,340 × 2,292` | **`2,282 mm`** | 3,750 | 28,750 | 24,000 |
| **40HQ** (40' High Cube) | `12,032 × 2,350 × 2,700` | `2,340 × 2,597` | **`2,587 mm`** | 3,900 | 28,600 | 24,000 |
| **45HQ** (45' High Cube) | `13,556 × 2,352 × 2,700` | `2,340 × 2,597` | **`2,587 mm`** | 4,800 | 27,700 | 24,000 |
| **40RH** (40' High Cube Reefer) | `11,599 × 2,290 × 2,545` | `2,290 × 2,557`\* | **`2,395 mm`** (red-line airflow) | 4,400 | 29,580 | 24,000 |

\* **40RH Reefer Usable Envelope (`11,449 × 2,290 × 2,395 mm`)**: FCL 3D automatically reserves **`150 mm` front evaporator clearance** and **`150 mm` top return-airflow gap** below the red load line so cold air circulates unimpeded over the cargo and back through the T-bar floor.

### Why a 262 cm (2,620 mm) Crate Fits a 40HQ Ceiling but Fails the Door
A 40HQ container has an interior ceiling of **`2,700 mm`**, yet its rear door header drops to **`2,597 mm`** (`2,587 mm` usable with `10 mm` clearance). A `2,620 mm` tall crate mathematically fits inside the box volume, so naive volume calculators report it as packed — while at the loading dock it physically cannot clear the door frame. FCL 3D intercepts this pre-booking with an explicit `DOOR_HEIGHT_EXCEEDED` verdict.

Interactive calculator: https://fcl3d.com/40hq-door-height-calculator.html

---

## 2. Road Semi-Trailers (North America & Europe)

| Trailer Preset | API Space Code | Interior L × W × H (mm) | Door Opening W × H (mm) | Tare (kg) | Max Payload (kg) |
|---|---|---|---:|---:|---:|
| **US 53ft Dry Van** | `US_53FT_DRY_VAN` | `16,000 × 2,540 × 2,743` | `2,490 × 2,690` | 6,800 | 20,412 (45,000 lb) |
| **EU 13.6m Semi-Trailer** | `EU_136M_TRAILER` | `13,600 × 2,480 × 2,700` | `2,450 × 2,650` | 6,500 | 24,000 |

Interactive calculator: https://fcl3d.com/us-53ft-trailer-loading-calculator.html

---

## 3. Global Pallet Standards (2-Stage Palletization → 40HQ)

In 2-stage mode (`PALLET_2STAGE_40HQ`), FCL 3D first packs cartons onto each target pallet standard with **zero overhang (`0 mm`)**, then packs the resulting unitized pallets into the 40HQ container with **`80 mm` forklift vertical lifting clearance** and single-layer non-stacking by default.

| Pallet Standard | API `target_pallet_code` | Footprint L × W (mm) | Base Height (mm) | Usable Cargo Height (mm) | Max Total Height (mm) | Tare (kg) | Max Payload (kg) | Primary Region |
|---|---|---|---:|---:|---:|---:|---:|---|
| **EUR1 / EPAL** | `EUR1` | `1,200 × 800` | 144 | 1,656 | 1,800 | 25 | 1,500 | Europe |
| **ISO2 / UK Industrial** | `ISO2` | `1,200 × 1,000` | 144 | 1,656 | 1,800 | 32 | 1,500 | UK / Industrial |
| **US GMA (48"×40")** | `US_GMA` | `1,219 × 1,016` | 140 | 1,689 | 1,829 | 22 | 1,800 | North America / Amazon FBA |
| **JIS T11 (11型)** | `JIS_T11` | `1,100 × 1,100` | 144 | 1,656 | 1,800 | 20 | 1,500 | Japan / East Asia (`20 × 1,100×1,100` per 40HQ floor) |

---

## 4. LCL vs. FCL Quick Reference

- **20GP nominal capacity**: `~33.2 m³` (typical practical carton load `25–28 m³` depending on carton geometry and stackability).
- **40GP nominal capacity**: `~67.7 m³` (typical practical load `54–58 m³`).
- **40HQ nominal capacity**: `~76.3 m³` (typical practical load `62–68 m³`).
- When cargo occupies under ~`15–18 m³` (roughly <50% of a 20GP), LCL consolidation may cost less than booking a dedicated 20GP, depending on destination CFS/destuffing charges. `fcl3d_compare_containers` computes exact packed utilization, unused tail space, and an LCL advisory automatically.

Interactive calculator: https://fcl3d.com/lcl-vs-fcl-container-calculator.html
