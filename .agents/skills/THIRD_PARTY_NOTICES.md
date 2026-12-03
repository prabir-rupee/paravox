# Third-party agent skills

These project-local skills include or adapt material from the upstream projects below. Upstream content is provided under its listed license; the PARAVOX-specific additions and restrictions are identified here.

## UI/UX Pro Max

- Source: [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/9ef93c0d87e466c23a5352ca0bc59f10c5fcca9f/.claude/skills/ui-ux-pro-max)
- Revision: `9ef93c0d87e466c23a5352ca0bc59f10c5fcca9f`
- License: MIT; see [ui-ux-pro-max-MIT.txt](./LICENSES/ui-ux-pro-max-MIT.txt). Copyright (c) 2024 Next Level Builder.
- Changes: added PARAVOX style, privacy, and script-use guardrails; copied required data, references, and runtime scripts, but not upstream tests.

## Engineering Manager

- Source: [darasoba/agent-skills](https://github.com/darasoba/agent-skills/tree/f88812211c6c96aff1fff173221d909ae725171b/skills/engineering-manager)
- Revision: `f88812211c6c96aff1fff173221d909ae725171b`
- License: MIT; see [darasoba-MIT.txt](./LICENSES/darasoba-MIT.txt). Copyright (c) 2026 Dara Sobaloju.
- Changes: added PARAVOX-specific Supabase, authentication, ownership, and migration guardrails; references are otherwise upstream.

## Supabase skills

- Source: [supabase/agent-skills](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7/skills)
- Revision: `c9be0e931b7930f7d02126d04774d904c381e7d7`
- Skills: `supabase` and `supabase-postgres-best-practices`.
- License: MIT; see [supabase-MIT.txt](./LICENSES/supabase-MIT.txt). Copyright (c) 2026 Supabase.
- Changes: added PARAVOX-specific access-control, key-handling, and migration guardrails; reference material is otherwise upstream.

## OWASP Secure Agent Playbook

- Source: [OWASP/secure-agent-playbook](https://github.com/OWASP/secure-agent-playbook/tree/65d4efd2cd0b081d52101e9708792b944e4ddebb)
- Revision: `65d4efd2cd0b081d52101e9708792b944e4ddebb`
- Skills adapted: `web-security-review`, `api-security-review`, `secrets-scan`, `sca-audit`, and `llm-risk-assess`.
- License: CC BY 4.0; see [owasp-CC-BY-4.0.md](./LICENSES/owasp-CC-BY-4.0.md).
- Changes: rewrote the selected procedures for static source/config review and threat modeling only. Active scanners, live probes, payloads, exploit scenarios, proof-of-concept exploits, and red-team execution are excluded.

The broad Agent Skills Hub and Microsoft skills collections were reviewed but are not installed; their catalogs are not sufficiently specific to PARAVOX.
