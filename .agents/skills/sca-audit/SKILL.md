---
name: sca-audit
description: 'Review dependency manifests and lockfiles for supply-chain risk using existing local evidence. Use for defensive dependency reviews without installing tools or contacting external services.'
---

# Software Composition Analysis Review

## PARAVOX constraints

Read `AGENTS.md` first. Do not add dependencies, install scanners, send project files to external services, or run commands against production.

## Procedure

1. Inspect only dependency manifests, lockfiles, and existing dependency-review configuration that are in scope for the task.
2. Use existing local audit output or already-configured CI reports if available. If none are available, report that CVE status was not verified; do not install a scanner or imply that a static review proves dependencies are vulnerability-free.
3. Record only package name, resolved version, advisory identifier, source, and available remediation version. Avoid copying secrets or unrelated lockfile contents into the report.
4. Separate confirmed advisories from unsupported concerns and recommend the smallest safe update. Do not apply dependency changes unless asked.

This skill is adapted from [OWASP Secure Agent Playbook](https://github.com/OWASP/secure-agent-playbook/tree/main/plugins/code-security-skills/skills/sca-audit). See [third-party notices](../THIRD_PARTY_NOTICES.md).
