# GitHub Release Checklist

Use this before pushing the first public repository.

- Confirm `.env`, `.env.*`, private keys, JWTs, logs, `node_modules`, and `dist` are not tracked.
- Run `pnpm lint`.
- Run `pnpm typecheck`.
- Run `pnpm test`.
- Run `pnpm build`.
- Review `docs/COMPLIANCE.md`.
- Review `docs/CODEX_DESKTOP_INSTALL.md` and replace local paths with generic placeholders.
- Create the GitHub repository as `appstoreconnect-codex-mcp`.
- Push the default branch.
- Add repository description: `Codex MCP server for compliant App Store Connect read-only automation and signed webhooks.`
