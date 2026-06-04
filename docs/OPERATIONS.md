# Operations

## Required Secrets

- `ASC_ISSUER_ID`: App Store Connect API issuer ID.
- `ASC_KEY_ID`: App Store Connect API key ID.
- `ASC_PRIVATE_KEY_PATH` or `ASC_PRIVATE_KEY_BASE64`: ES256 private key.
- `ASC_WEBHOOK_SECRET`: Shared secret used to verify webhook signatures.

Optional settings:

- `ASC_ALLOWED_APP_IDS`: Comma-separated app IDs allowed for future write operations.
- `ASC_ENABLE_WRITE_TOOLS`: Defaults to `false`.
- `ASC_REQUIRE_CONFIRMATION`: Defaults to `true`.
- `SLACK_WEBHOOK_URL`: Reserved for notification integrations.

## MCP Server

Run locally:

```bash
pnpm dev:mcp
```

Codex should connect to the stdio process. Only read-only `asc.*` tools are exposed.

## Webhook API

Run locally:

```bash
pnpm dev:webhook
```

Configure App Store Connect to call:

```text
POST https://your-domain.example/webhooks/app-store-connect
```

The server reads the raw request body, verifies `x-apple-signature` with HMAC-SHA256 and `ASC_WEBHOOK_SECRET`, then parses JSON. Invalid signatures are rejected before parsing.

## Troubleshooting

- `401` from Apple: verify issuer ID, key ID, private key, and API key roles.
- `403` from Apple: verify API key permissions for the app.
- Webhook `401`: verify `ASC_WEBHOOK_SECRET` and signature header formatting.
- Duplicate webhook event: expected behavior; event IDs are processed idempotently.
- Empty MCP responses: confirm API key access to the target account and app.
