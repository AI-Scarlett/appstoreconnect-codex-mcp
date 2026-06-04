# Contributing

Thanks for helping improve `appstoreconnect-codex-mcp`.

## Development

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Compliance Rules

Contributions must preserve these boundaries:

- Use only the official App Store Connect API and webhook notifications.
- Do not add browser automation for App Store Connect login.
- Do not store Apple ID passwords, cookies, browser sessions, or 2FA tokens.
- Do not log private keys, JWTs, webhook secrets, or secret-bearing payloads.
- Keep write tools disabled by default.
- Require allowlisted app IDs, exact confirmation text, and audit logs before any future write operation.

## Pull Requests

- Keep changes focused.
- Add tests for behavior changes.
- Update docs when adding tools, env vars, or operational steps.
- Avoid committing generated `dist`, `node_modules`, `.env`, logs, or private key files.
