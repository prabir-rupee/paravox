---
name: secrets-scan
description: 'Defensively inspect source code and safe-to-read configuration for accidentally embedded credentials. Never open secret-bearing environment files or reveal secret values.'
---

# Secrets Scan

## PARAVOX constraints

Read `AGENTS.md` first. Never read or print `.env.local`, environment values, private keys, tokens, passwords, or actual vault credentials. Do not send suspected values to an external scanner or service.

## Procedure

1. Limit review to source files and placeholder-only examples such as `.env.example`. Exclude `.env.local`, `.env.*.local`, secret stores, generated output, and files explicitly intended to contain secrets.
2. Look for likely credentials embedded in source or configuration, including hard-coded passwords, API keys, private-key blocks, and connection strings with credentials. Do not quote the value in tool output or findings.
3. For each likely match, report only the file, line, secret category, and a redacted indicator. Distinguish placeholders and test fixtures from probable live values without printing them.
4. Recommend moving real credentials to the approved secret store and rotating a confirmed exposed credential. Do not perform rotations or edit environment files.

This skill is adapted from [OWASP Secure Agent Playbook](https://github.com/OWASP/secure-agent-playbook/tree/main/plugins/code-security-skills/skills/secrets-scan). See [third-party notices](../THIRD_PARTY_NOTICES.md).
