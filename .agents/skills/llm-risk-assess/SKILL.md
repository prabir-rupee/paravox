---
name: llm-risk-assess
description: 'Assess AI feature security from source code and architecture documents. Use for static review of provider data flows, secret boundaries, output handling, and tool permissions.'
---

# LLM Risk Assessment

## PARAVOX constraints

Read `AGENTS.md` and the AI-monitoring design first. Never send vault content, names, filenames, URLs, credentials, raw errors, or keys to an AI provider. Do not run probes, red-team tests, or checks against a live provider or production service.

## Procedure

1. Trace the AI feature’s data flow from inputs through preprocessing, provider request, response handling, persistence, and user-visible output using source and design documents only.
2. Check that provider payloads are allow-listed and content-free, API keys remain server-side and encrypted as required, generated output is treated as untrusted, tool permissions are minimized, and user-triggered operations are authorized.
3. Review retention, logging, rate/cost limits, provider failure handling, and whether the feature can disclose private metadata.
4. Report only source-backed risks with file/line or document section, impact, confidence, and a minimal defensive remediation. State unavailable evidence plainly.
5. Do not include attack prompts, payloads, bypass techniques, exploit scenarios, or red-team instructions.

This skill is adapted from [OWASP Secure Agent Playbook](https://github.com/OWASP/secure-agent-playbook/tree/main/plugins/ai-security-skills/skills/llm-risk-assess). See [third-party notices](../THIRD_PARTY_NOTICES.md).
