---
name: web-security-review
description: 'Review PARAVOX web application source and configuration for security weaknesses. Use for defensive, static reviews of authentication, access control, data handling, uploads, and deployment settings.'
---

# Web Security Review

## PARAVOX constraints

Read `AGENTS.md` and the existing Copilot instructions first. They override this skill. PARAVOX is a private, single-owner vault. Never read `.env.local`, send vault content to an AI provider, reveal secrets, or run checks against production.

## Procedure

1. Review only the source files, migrations, and configuration selected for the review. Do not probe a running application or use an active scanner.
2. Trace the relevant data flow and check:
   - `requireSession()` on every protected route and server action, plus server-side ownership checks.
   - Zod validation and origin checks on state-changing requests.
   - Private-by-default media, document, and download access; safe handling of uploaded files.
   - Secret handling, encryption boundaries, logs, error responses, and AI-provider payload limits.
   - Rate limits, lockouts, cron authorization, and migration/RLS requirements stated in `AGENTS.md`.
3. Report only evidence supported by the reviewed source. Include file and line, impact, confidence, and a minimal remediation. Do not include exploit payloads or proof-of-concept instructions.
4. If the evidence is incomplete, state what could not be verified instead of assuming a vulnerability or a control.

This skill is adapted from [OWASP Secure Agent Playbook](https://github.com/OWASP/secure-agent-playbook/tree/main/plugins/code-security-skills/skills/web-security-review). See [third-party notices](../THIRD_PARTY_NOTICES.md).
