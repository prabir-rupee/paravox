# GEMINI.md: PARAVOX

Instructions for Gemini agents in Antigravity.

**`AGENTS.md` is the main rulebook. Read it before doing anything and follow it.** This file adds working habits only. If the two ever conflict, follow `AGENTS.md` and tell the owner.

## At the start of every session

1. Read `AGENTS.md`.
2. Read `TASKS.md` to find the current task; read `docs/PROGRESS.md` once task T1.10 creates it.
3. Read the matching phase in `IMPLEMENTATION_PLAN.md` and the related section of `docs/PRD.md`.
4. Inspect the existing code. Do not rely on memory of earlier sessions.
5. Tell the owner the current task and your plan.

## While working

- Work on one phase at a time, in task order.
- For a new phase, present the plan and wait for approval before writing code.
- Mark a task `[/]` when you start it and `[x]` only after it is tested.
- For tasks marked **(Owner)**, explain the steps and wait. Never invent keys, passwords or account details.
- Ask before running commands that delete data, reset the database, force-push or deploy to production.
- Check official documentation before using an API you are unsure about.
- If the same fix fails twice, stop, explain what you found and propose options.

## Before saying "done"

- Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.
- Check UI changes in the browser at desktop and mobile widths.
- Confirm the phase gate in `TASKS.md`.
- Update `TASKS.md` and, once it exists, `docs/PROGRESS.md`.

## Reporting

End each task with:

- **Changed:** files and behaviour
- **Tested:** commands run and their results
- **Not tested:** anything you could not verify
- **Owner action:** anything needed from the owner
- **Next:** the next task ID

Use plain, short language.

## Critical reminders

- Never expose or commit secrets.
- Never hardcode the login passwords.
- Never send vault content to an AI provider, including in debugging prompts or test data.
- Never claim something works unless you ran it.
