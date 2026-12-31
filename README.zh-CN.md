# FCL 3D — 确定性 3D 集装箱装柜远程 MCP 服务与 AI Agent 技能包

[English](./README.md) | **简体中文**

[![官网工作台](https://img.shields.io/badge/3D_装柜工作台-fcl3d.com-2563eb)](https://fcl3d.com/about.html?lang=zh)
[![远程 MCP](https://img.shields.io/badge/Remote_MCP-Streamable_HTTP-0f766e)](https://mcp.fcl3d.com/mcp)
[![Claude Code 插件](https://img.shields.io/badge/Claude_Code-插件与技能就绪-7c3aed)](#一快速接入主流-ai-客户端零本地部署)
[![零大模型 Token](https://img.shields.io/badge/排柜引擎-0_LLM_Tokens-16a34a)](#四为什么要用确定性引擎而不是大模型口算)
[![薄壳 MIT 协议](https://img.shields.io/badge/薄壳协议-MIT-475569)](./LICENSE)

**[FCL 3D](https://fcl3d.com/about.html?lang=zh)** 官方公开薄壳 **Claude Code 插件**、**跨平台 AI Agent Skill（技能包）** 与 **远程 Streamable HTTP MCP 客户端** —— 面向外贸出口、跨境卖家、货代与供应链开发者的确定性整数毫米 3D 集装箱、欧美半挂车与两阶段打托排柜引擎。

只需一行配置，即可让 **Claude Code、Claude Desktop、OpenAI Codex CLI、Cursor、Windsurf、Cline、OpenClaw 或 Google Antigravity** 直接调用真实的 3D 装柜几何求解器：**12 项物理与装载安全核验**、**40HQ 高柜 `2587 mm` 可用门高拦截**、**LCL 拼箱 vs FCL 整柜对比**、**40RH 冷柜风道扣除**、**中日欧美四国两阶段打托（含日本 `JIS T11`）**，并实时返回**可点开旋转复核的 3D 交互分享链接**——求解过程消耗 **0 LLM Token**，无需安装任何本地重型依赖。

> **架构与知识产权边界说明：** 本公开仓库**仅包含**薄壳元信息（`.claude-plugin/`、`skills/`、`SKILL.md`、`server.json`、`.mcp.json`、公开国际集装箱/托盘参考表、实测示例以及零依赖 HTTP/MCP 命令行转发脚本 `scripts/client.mjs`）。确定性 3D 排柜算法、12 项几何物理核验与双语 PDF 生成器均运行在官方托管云服务（`https://mcp.fcl3d.com/mcp` 与 `https://api.fcl3d.com`）与浏览器本地工作台。

---

## 一、快速接入主流 AI 客户端（零本地部署）

### 1. Claude Code 插件市场（一次同时安装 Skill 技能 ＋ 远程 MCP）
```bash
/plugin marketplace add Brybus/fcl3d-mcp
/plugin install fcl3d-mcp@fcl3d-official
```

### 2. Claude Code（直接挂载远程 MCP）
```bash
claude mcp add --transport http fcl3d https://mcp.fcl3d.com/mcp
```

### 3. 通用跨端技能安装（`skills.sh` — 适配 Claude Code / Codex / Cursor / Windsurf / Cline / Antigravity）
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

### 6. Cursor / Windsurf / Cline / Claude Desktop（`mcp.json` 配置）
```json
{
  "mcpServers": {
    "fcl3d": {
      "url": "https://mcp.fcl3d.com/mcp"
    }
  }
}
```

### 7. OpenClaw 与自主智能体自动发现入口
- 机器可读工具清单：https://fcl3d.com/.well-known/agent-tools.json
- 结构化大模型说明：https://fcl3d.com/llms.txt
- 机器可读定价说明：https://fcl3d.com/pricing.md

---

## 二、提供的 4 个远程 MCP 确定性工具（`MCP 2025-03-26`）

| 工具名称 | 核心用途 | 返回的实测工程结果 |
|---|---|---|
| `fcl3d_pack_container` | 将结构化 SKU 或微信/Excel/CSV 原始货单排入 `20GP`、`40GP`、`40HQ`、`45HQ`、`40RH`、`US_53FT_DRY_VAN`、`EU_136M_TRAILER`、`PALLET_2STAGE_40HQ` 或自定义出口木箱/矩形空间（`custom_space`，仅做标准装填计算，不含切板 BOM）。 | 所需柜数/箱数、平均容积率、已知毛重、重心可验证状态、`12/12` 安全核验结果、明确未装原因码（如 `DOOR_HEIGHT_EXCEEDED`、`PAYLOAD_EXCEEDED`）及紧凑 `v2` 只读 3D 分享链接 `share_url`（向后兼容 `v1`）。 |
| `fcl3d_compare_containers` | 一键同单对比多款载具或可选 `custom_space` 木箱（默认 `20GP`、`40GP`、`40HQ`；传 `custom_space` 时默认 `CUSTOM_CRATE`、`20GP`、`40HQ`），支持勾选目的港 `24t` 公路参考限重。 | 推荐柜型、各方案柜数与容积率、尾端余量（`m³`）、LCL 拼箱建议（`lcl_advisory`）及紧凑推荐方案 3D 分享链接。 |
| `fcl3d_parse_packing_list` | 解析中英混排 CSV/TSV/Markdown/聊天记录货单，自动换算 `mm/cm/m/in/ft` 与 `kg/lb/斤`，识别 `TBD` 缺失重量。 | 标准整数毫米与公斤 SKU 列表（可直接原样传给 `fcl3d_pack_container`）、异常行提示与标黄待确认计数（缺失重量保持 `null`，绝不静默填 `0`）。 |
| `fcl3d_list_container_specs` | 查询内置 ISO 668 海运集装箱、欧美半挂车与四国国际标准托盘规格。 | 内径尺寸、柜门开口与可用门高（40HQ 门框 `2597 mm` / 可用 `2587 mm`）、冷柜风道净空、自重与最大载重。 |

---

## 三、内置载具与国际托盘参考尺寸（工程标准速查）

完整规格与物理约束说明见 [`docs/container-dimensions-and-door-clearance.md`](./docs/container-dimensions-and-door-clearance.md)。

### ISO 668 集装箱与欧美公路半挂车

| 载具代码 | 内径 长×宽×高 (mm) | 门框开口 宽×高 (mm) | 默认可用门高（`-10 mm` 余量） | 最大载重 (kg) | 目的港 24t 公路参考 (kg) |
|---|---|---|---:|---:|---:|
| `20GP` | `5,900 × 2,352 × 2,395` | `2,340 × 2,292` | `2,282 mm` | 28,130 | 24,000 |
| `40GP` | `12,032 × 2,352 × 2,395` | `2,340 × 2,292` | `2,282 mm` | 28,750 | 24,000 |
| `40HQ`（高柜） | `12,032 × 2,350 × 2,700` | `2,340 × 2,597` | **`2,587 mm`** | 28,600 | 24,000 |
| `45HQ` | `13,556 × 2,352 × 2,700` | `2,340 × 2,597` | **`2,587 mm`** | 27,700 | 24,000 |
| `40RH`（高冷柜） | `11,449 × 2,290 × 2,395`\* | `2,290 × 2,557` | **`2,395 mm`**（红线风道） | 29,580 | 24,000 |
| `US_53FT_DRY_VAN` | `16,000 × 2,540 × 2,743` | `2,490 × 2,690` | `2,680 mm` | 20,412 | 20,412 |
| `EU_136M_TRAILER` | `13,600 × 2,480 × 2,700` | `2,450 × 2,650` | `2,640 mm` | 24,000 | 24,000 |

\* `40RH` 冷柜自动扣除前壁蒸发器 `150 mm` 与顶部回风红线 `150 mm` 净空，确保冷气循环畅通。

### 两阶段标准打托（`PALLET_2STAGE_40HQ` · 零悬出）

| 托盘代码 `target_pallet_code` | 国际标准 | 托盘底面 (mm) | 可堆货高度 (mm) | 总高上限 (mm) | 单托载重上限 (kg) |
|---|---|---|---:|---:|---:|
| `EUR1` | 欧标 EUR1 / EPAL | `1,200 × 800` | `1,656` | `1,800` | 1,500 |
| `ISO2` | 英标 / 工业托盘 ISO2 | `1,200 × 1,000` | `1,656` | `1,800` | 1,500 |
| `US_GMA` | 美标 GMA 48"×40"（北美 / FBA） | `1,219 × 1,016` | `1,689` | `1,829` | 1,800 |
| `JIS_T11` | 日标 11 型（日本 / 东亚线） | `1,100 × 1,100` | `1,656` | `1,800` | 1,500 |

---

## 四、为什么要用确定性引擎而不是大模型口算

大语言模型擅长理解文本，但直接口算 3D 装柜往往只拿总方数（CBM）粗除，容易忽略关键现场约束：
1. **高柜门高瓶颈**：40HQ 柜内净高 `2,700 mm`，但后门框仅 `2,597 mm`（扣除 `10 mm` 装车安全余量后可用门高 **`2,587 mm`**），`262 cm` 的木箱算体积装得下、现场根本推不进门；
2. **整数毫米防重叠与底面 100% 支撑**：杜绝悬空、错位或穿透；
3. **顶压承重与易碎禁叠**：严格遵守 `max_load_above_kg`、易碎禁压、重货仅放底层；
4. **纵横向重心偏移（CoG）**：按 CTU 准则输出偏载核验与加固提示；
5. **冷柜风道与两阶段零悬出打托**：自动预留 `40RH` 风道与叉车 `80 mm` 起升余量。

FCL 3D 通过确定性云端求解器（0 LLM Token）给出精准结果，并附带浏览器本地打开即可旋转复核的 3D 分享链接（`https://fcl3d.com/#plan=...`），让 AI 助手、业务员与现场装柜工长看同一张图纸。

---

## 五、零依赖命令行实测示例（Node.js 18+）

仓库自带零依赖转发脚本 `scripts/client.mjs`（无需 `npm install`），可直接跑现网示例：

```bash
# 1. 检查云端接口健康状态与 MCP 工具列表
node scripts/client.mjs health
node scripts/client.mjs mcp-list

# 2. 实测 262 cm 木箱拦截（高于 40HQ 2587 mm 可用门高，返回 DOOR_HEIGHT_EXCEEDED）
node scripts/client.mjs pack --file examples/40hq-door-clearance-trap.json

# 3. 同单对比 20GP / 40GP / 40HQ 并启用目的港 24t 公路限重
node scripts/client.mjs compare --file examples/lcl-vs-fcl-furniture.json

# 4. 实测日本线 JIS T11（1100×1100 mm）两阶段打托装入 40HQ
node scripts/client.mjs pack --file examples/jis-t11-japan-pallet-40hq.json

# 5. 直接解析微信/Excel 混排中英文货单（含 TBD 缺失重量标黄保护）
node scripts/client.mjs parse --text "Export Cabinet 120x70x85cm 62kg 24pcs; Glass Lamp 60x50x50cm TBD 12pcs"
```

---

## 六、高频工程问答（FAQ）

- **40HQ 高柜实际能进多高的货物？**
  虽然柜内高度为 `2,700 mm`，但门框高 `2,597 mm`，扣除 `10 mm` 装车安全余量后可用门高为 **`2,587 mm`**。超过此高度的刚性木箱无法水平进门。在线计算器：https://fcl3d.com/40hq-door-height-calculator.html
- **一个 40HQ 集装箱底面能放多少个日本 `JIS T11`（1100×1100 mm）标准托盘？**
  40HQ 内底面 `12,032 × 2,350 mm` 单层可平整摆入 **20 个 `JIS T11` 托盘**（宽 2 列 × 深 10 排 = `2,200 × 11,000 mm`），保留侧向与门端叉车操作余量。可直接运行 [`examples/jis-t11-japan-pallet-40hq.json`](./examples/jis-t11-japan-pallet-40hq.json) 复现。
- **大概多少方（CBM）从 LCL 拼箱换成 20GP 整柜更划算？**
  视起运港与目的港拼箱拆箱费（CFS）而定，通常货量达到 **`15–18 m³`**（约占 20GP 理论容积 `33.2 m³` 一半左右）时，整柜往往更经济且少货损。调用 `fcl3d_compare_containers` 或打开 [LCL vs FCL 计算器](https://fcl3d.com/lcl-vs-fcl-container-calculator.html) 即可对比实际容积率与余量。
- **在网页工作台算柜会上传客户货单吗？**
  不会。在 [fcl3d.com](https://fcl3d.com/) 网页工作台中，表格读取、3D 排柜、12 项安全核验、双语 PDF 与 3 表 Excel 导出全部在您的浏览器本地完成，严格零照片上传；仅主动调用远程 API/MCP 时在云端瞬时计算，不持久化保存货单。

---

## 七、免费体验与商业授权方案（`fcl3d.com`）

### 远程 API / MCP 调用配额

| 配额项 | 公开免费体验（免 Key） | Pro API Key（`FCL3D_API_KEY`） |
|---|---|---|
| 单次最大 SKU 数 | `25` | `100` |
| 单次最大总箱数 | `1,000` | `5,000` |
| 单次同单比柜数 | `3` | `6` |
| 货单解析最大行数 | `200` | `2,000` |

### 网页工作台与商业方案

| 方案 | 价格（USD） | 核心权益 |
|---|---|---|
| **免费体验** | `$0`（永久免费） | 免注册浏览器本地排柜（单柜 ≤3 款货品）、含轻水印预览 PDF 与基础 3 表 `.xlsx` 体验、40HQ 门高核验、只读 3D 分享链接 |
| **单票报告包** | `$9.99`（一次性买断） | 含 `5` 次无水印买家英文 + 工厂中文双轨 4 页 PDF 与 3 表 `.xlsx` 导出，无自动续费 |
| **专业与货代白标版** | `$29/月` 或 `$249/年`（省 28%） | 无限次无水印双轨 PDF + 3 表 `.xlsx`、自定义公司抬头/本地 Logo/PO 提单号白标、40RH 冷柜、US 53ft / EU 13.6m 挂车、四国两阶段打托（含 `JIS T11`） |
| **专业版一次性通行证** | `$35 / 30 天` 或 `$279 / 365 天` | 与专业白标版权益完全一致，到期结束无自动续费（支持支付宝与主流国际卡） |

所有付费结算与税务发票均由 Creem（Merchant of Record）安全处理；一次性买断方案支持 **Visa、Mastercard、Amex、Apple Pay、Google Pay 与 Alipay（支付宝）**，均享 7 天条件退款保障。详情见 https://fcl3d.com/about.html?lang=zh#pricing

---

## 八、官方入口与技术支持

- **3D 装柜工作台**：https://fcl3d.com/
- **产品介绍与 4 步实景教程**：https://fcl3d.com/about.html?lang=zh
- **客服邮箱**：`support@fcl3d.com`

## 开源范围与免责说明

本仓库内的薄壳封装文件（`SKILL.md`、`skills/`、`scripts/client.mjs`、`docs/`、`examples/`、`.mcp.json`、`server.json` 及 `.claude-plugin/*`）采用 MIT 协议开源（见 [`LICENSE`](./LICENSE)）；托管在 `https://fcl3d.com` 的确定性 3D 排柜内核、工作台界面与双轨 PDF 生成器仍属 FCL 3D 专有软件。

排柜结果按现状（As-Is）仅供装柜前规划参考，不构成认证 SOLAS VGM 申报或现场绑扎加固合规担保；实际装车前请以现场实箱尺寸与过磅称重为准。
