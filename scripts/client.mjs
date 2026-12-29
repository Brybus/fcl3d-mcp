#!/usr/bin/env node
/**
 * FCL 3D — Official Thin-Shell Remote API & MCP CLI Client (Zero Dependencies).
 *
 * Strictly forwards requests to the managed FCL 3D cloud service:
 *   - REST API: https://api.fcl3d.com
 *   - Remote MCP: https://mcp.fcl3d.com/mcp
 *
 * Contains zero local packing solver or geometry audit code.
 */

import { readFileSync } from "node:fs";

const API_BASE = (process.env.FCL3D_API_BASE || "https://api.fcl3d.com").replace(/\/+$/, "");
const MCP_URL = process.env.FCL3D_MCP_URL || "https://mcp.fcl3d.com/mcp";
const API_KEY = process.env.FCL3D_API_KEY || "";

function buildHeaders(extra = {}) {
  const headers = {
    "Content-Type": "application/json",
    "User-Agent": "fcl3d-mcp-shell/1.0.0",
    ...extra,
  };
  if (API_KEY) {
    headers["Authorization"] = `Bearer ${API_KEY}`;
  }
  return headers;
}

function parseArgs(argv) {
  const [cmd = "help", ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = rest[i + 1];
    if (!next || next.startsWith("--")) {
      flags[key] = true;
    } else {
      flags[key] = next;
      i += 1;
    }
  }
  return { cmd, flags };
}

function loadInputPayload(flags) {
  if (flags.file) {
    const raw = readFileSync(String(flags.file), "utf8");
    if (String(flags.file).endsWith(".json")) {
      return JSON.parse(raw);
    }
    return { raw_text: raw };
  }
  if (flags.text) {
    return { raw_text: String(flags.text) };
  }
  return {};
}

async function callJson(url, options) {
  const res = await fetch(url, options);
  const text = await res.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { status: res.status, body: text };
  }
  if (!res.ok) {
    console.error(JSON.stringify({ ok: false, status: res.status, error: parsed }, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify(parsed, null, 2));
}

async function callMcpTool(toolName, args) {
  const payload = {
    jsonrpc: "2.0",
    id: Date.now(),
    method: "tools/call",
    params: {
      name: toolName,
      arguments: args,
    },
  };
  await callJson(MCP_URL, {
    method: "POST",
    headers: buildHeaders({ Accept: "application/json, text/event-stream" }),
    body: JSON.stringify(payload),
  });
}

function printHelp() {
  console.log(`FCL 3D Thin-Shell Client (Remote Cloud Engine)
Endpoints:
  API: ${API_BASE}
  MCP: ${MCP_URL}

Usage:
  node scripts/client.mjs health
  node scripts/client.mjs mcp-list
  node scripts/client.mjs specs [--category all|containers|trailers|pallets]
  node scripts/client.mjs parse --text "<packing list>" [--file list.csv]
  node scripts/client.mjs pack --space 40HQ --text "<packing list>" [--objective volume_first|stability_first|weight_balance_first|min_containers|lifo_first] [--road-limit-24t] [--lang en|zh]
  node scripts/client.mjs compare --text "<packing list>" [--spaces 20GP,40GP,40HQ] [--road-limit-24t] [--lang en|zh]
  node scripts/client.mjs mcp --tool <tool_name> --args '{"space":"40HQ","raw_text":"..."}'
`);
}

async function main() {
  const { cmd, flags } = parseArgs(process.argv.slice(2));
  if (cmd === "help" || cmd === "--help" || cmd === "-h") {
    printHelp();
    return;
  }

  if (cmd === "health") {
    await callJson(`${API_BASE}/health`, { method: "GET", headers: buildHeaders() });
    return;
  }

  if (cmd === "mcp-list") {
    await callJson(MCP_URL, {
      method: "POST",
      headers: buildHeaders({ Accept: "application/json, text/event-stream" }),
      body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/list" }),
    });
    return;
  }

  if (cmd === "specs") {
    await callMcpTool("fcl3d_list_container_specs", {
      category: flags.category ? String(flags.category) : "all",
    });
    return;
  }

  if (cmd === "parse") {
    const input = loadInputPayload(flags);
    const body = {
      text: input.text || input.raw_text || "",
      ...(flags["length-unit"] ? { default_length_unit: String(flags["length-unit"]) } : {}),
      ...(flags["weight-unit"] ? { default_weight_unit: String(flags["weight-unit"]) } : {}),
    };
    await callJson(`${API_BASE}/api/v1/parse`, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify(body),
    });
    return;
  }

  if (cmd === "pack") {
    const input = loadInputPayload(flags);
    const body = {
      ...input,
      space: String(flags.space || input.space || "40HQ"),
      ...(flags.objective ? { objective: String(flags.objective) } : {}),
      ...(flags["road-limit-24t"] ? { road_limit_24t: true } : {}),
      ...(flags.lang ? { lang: String(flags.lang) } : {}),
    };
    await callJson(`${API_BASE}/api/v1/pack`, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify(body),
    });
    return;
  }

  if (cmd === "compare") {
    const input = loadInputPayload(flags);
    const spaces = flags.spaces
      ? String(flags.spaces).split(",").map((s) => s.trim()).filter(Boolean)
      : undefined;
    const body = {
      ...input,
      ...(spaces ? { spaces } : {}),
      ...(flags.objective ? { objective: String(flags.objective) } : {}),
      ...(flags["road-limit-24t"] ? { road_limit_24t: true } : {}),
      ...(flags.lang ? { lang: String(flags.lang) } : {}),
    };
    await callJson(`${API_BASE}/api/v1/compare`, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify(body),
    });
    return;
  }

  if (cmd === "mcp") {
    const tool = String(flags.tool || "");
    if (!tool) {
      console.error("Missing --tool <tool_name>");
      process.exit(1);
    }
    const args = flags.args ? JSON.parse(String(flags.args)) : {};
    await callMcpTool(tool, args);
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
