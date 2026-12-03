---
name: api-security-review
description: 'Review PARAVOX API routes and server actions for security issues using source inspection only. Use when auditing request validation, sessions, ownership, access control, or state-changing endpoints.'
---

# API Security Review

## PARAVOX constraints

Read `AGENTS.md` and the existing Copilot instructions first. They override this skill. PARAVOX has no Supabase Auth; protected operations use `requireSession()` and server-side ownership checks. Never test a live endpoint or use production data.

## Procedure

1. Identify the selected route handlers and server actions from source. Do not enumerate endpoints on a running service.
2. For each state-changing operation, verify session enforcement inside the handler/action, Zod validation, origin validation, rate limiting where required, and explicit ownership checks.
3. Check that reads and writes return only intended data, private records remain protected, errors avoid internal details, and public share links follow the project’s revocation rules.
4. Review upload/download paths for size, type, budget, authorization, and safe-preview controls. Treat uploaded HTML, scripts, and code as untrusted data.
5. Report source-backed findings with file and line, impact, confidence, and a minimal remediation. Do not generate payloads, exploit scenarios, or proof-of-concept instructions.

This skill is adapted from [OWASP Secure Agent Playbook](https://github.com/OWASP/secure-agent-playbook/tree/main/plugins/code-security-skills/skills/api-security-review). See [third-party notices](../THIRD_PARTY_NOTICES.md).
