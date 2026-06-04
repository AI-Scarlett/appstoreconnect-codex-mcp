# Codex Desktop Install

This MCP server runs over stdio. Codex Desktop loads it from `~/.codex/config.toml`.

## 1. Build

```bash
pnpm install
pnpm build
```

## 2. Prepare App Store Connect Credentials

Create an App Store Connect API key in Apple Developer/App Store Connect, then keep the `.p8` file outside the repository.

Recommended variables:

```text
ASC_ISSUER_ID=your-issuer-id
ASC_KEY_ID=your-key-id
ASC_PRIVATE_KEY_PATH=/secure/path/AuthKey_YOURKEYID.p8
ASC_ENABLE_WRITE_TOOLS=false
ASC_REQUIRE_CONFIRMATION=true
ASC_ALLOWED_APP_IDS=
```

Do not put private key contents, Apple ID passwords, cookies, or 2FA tokens in Codex config.

## 3. Configure Codex

Append this block to `~/.codex/config.toml` and adjust paths:

```toml
[mcp_servers.app_store_connect]
command = "/path/to/node"
args = ["/path/to/appstoreconnect-codex-mcp/apps/asc-mcp-server/dist/index.js"]
startup_timeout_sec = 120

[mcp_servers.app_store_connect.env]
ASC_ISSUER_ID = "your-issuer-id"
ASC_KEY_ID = "your-key-id"
ASC_PRIVATE_KEY_PATH = "/secure/path/AuthKey_YOURKEYID.p8"
ASC_ENABLE_WRITE_TOOLS = "false"
ASC_REQUIRE_CONFIRMATION = "true"
ASC_ALLOWED_APP_IDS = ""
LOG_LEVEL = "warn"
```

Restart Codex Desktop or open a new Codex session after editing the config.

## 4. Smoke Test

You can test the server manually:

```bash
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"local-check","version":"0.0.1"}}}\n{"jsonrpc":"2.0","method":"notifications/initialized","params":{}}\n{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}\n' \
  | ASC_ISSUER_ID=your-issuer-id \
    ASC_KEY_ID=your-key-id \
    ASC_PRIVATE_KEY_PATH=/secure/path/AuthKey_YOURKEYID.p8 \
    ASC_ENABLE_WRITE_TOOLS=false \
    ASC_REQUIRE_CONFIRMATION=true \
    node apps/asc-mcp-server/dist/index.js
```
