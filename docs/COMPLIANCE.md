# Compliance Boundaries

## Allowed

- Use the official App Store Connect API.
- Use App Store Connect webhook notifications.
- Load API credentials from environment variables or secret files.
- Expose read-only `asc.*` tools to Codex.
- Store webhook event IDs and audit records that do not contain secrets.

## Prohibited

- Simulating App Store Connect web login.
- Saving Apple ID passwords, session cookies, browser profiles, or 2FA tokens.
- Bypassing or weakening Apple 2FA.
- Logging private keys, JWTs, webhook secrets, Apple ID credentials, or raw secret-bearing payloads.
- Enabling write operations by default.

## Write Operation Policy

V3 write operations are represented by guard interfaces only. They must remain disabled unless all of the following are true:

- `ASC_ENABLE_WRITE_TOOLS=true`
- The target app ID is listed in `ASC_ALLOWED_APP_IDS`.
- `ASC_REQUIRE_CONFIRMATION=true`
- The user supplies `confirmationText` exactly matching the server-generated phrase.
- An audit log entry is written before and after the operation.

No write MCP tools are registered in the current implementation.
