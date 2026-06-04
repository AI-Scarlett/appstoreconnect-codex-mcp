# Security Policy

## Supported Versions

The project is pre-1.0. Security fixes should target the default branch.

## Reporting a Vulnerability

Please do not disclose vulnerabilities publicly before maintainers have had time to assess and fix them.

When reporting, include:

- A concise description of the issue.
- Steps to reproduce.
- Potential impact.
- A suggested mitigation if you have one.

Do not include real Apple private keys, JWTs, webhook secrets, Apple ID passwords, cookies, or 2FA tokens in reports.

## Secret Handling

This project expects credentials to be injected through environment variables or secure files outside the repository:

- `ASC_ISSUER_ID`
- `ASC_KEY_ID`
- `ASC_PRIVATE_KEY_PATH` or `ASC_PRIVATE_KEY_BASE64`
- `ASC_WEBHOOK_SECRET`

Never commit real secrets.
