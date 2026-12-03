# T1.04: Testing and lint tooling

**Status:** Owner-approved
**Date:** 2026-12-03

## Goal

Set up linting, unit testing, end-to-end testing, and npm scripts for the Next.js 16 foundation. Prove the tooling works against the existing placeholder without adding PARAVOX product behavior.

## Design

- Use ESLint's flat configuration with the Next.js Core Web Vitals and TypeScript rules.
- Use Vitest with the React plugin, jsdom, React Testing Library, and the TypeScript path alias plugin for synchronous component tests.
- Use Playwright Test with Chromium, Firefox, and WebKit projects. Its web server starts the Next.js development server for the homepage smoke test.
- Add minimal unit and browser tests that assert the placeholder heading and supporting text.
- Add `typecheck`, `lint`, `test`, and `test:e2e` npm scripts, retaining the existing Next.js scripts. The typecheck script runs `next typegen` before `tsc --noEmit` so generated route types exist.

## Scope and boundaries

Add only test/lint dependencies, their configuration, smoke tests, and the corresponding npm scripts. Keep the existing `.gitignore`, README command list, app behavior, and scaffold configuration unless validation exposes a directly related issue. Do not add CI workflows, application features, external-service tests, or domain-specific folders; CI belongs to T1.09.

## Validation

Run type generation and TypeScript checking, ESLint, Vitest, Playwright in all configured browsers, and the production build. Install Playwright browser binaries only if they are missing. Confirm the lockfile is consistent and the diff contains no unrelated changes.

## Alternatives considered

- Adapting the official example templates risks replacing or duplicating files in the existing scaffold.
- Adding configs without smoke tests would not verify that the runners are wired to the app.

The native configurations plus smoke tests are the smallest approach that produces usable checks for this repository.
