# T1.03: Next.js foundation

**Status:** Approved design; awaiting owner review
**Date:** 2026-12-03

## Goal

Create the minimal Next.js 16 application foundation required by T1.03: App Router, strict TypeScript, and Tailwind CSS. This task does not implement PARAVOX product features.

## Approach

Generate a minimal Next.js 16 project in a temporary directory, then merge only the application and framework configuration into the existing repository root. This avoids overwriting the existing documentation, skills, task checklist, and project-specific README. Use the supported scaffolder rather than hand-writing framework defaults.

The app uses the `src/` directory and App Router. Its initial page is a small placeholder, not a finished dashboard or login experience. Strict TypeScript stays enabled. Tailwind is configured using the conventions generated for the selected Next.js 16 release.

## Scope and boundaries

Expected files are the package manifest and lockfile, Next.js/TypeScript/Tailwind/PostCSS configuration, and the minimal `src/app` entry files and generated app assets. Preserve existing project documentation and `.gitignore`; merge any generator ignore rules deliberately rather than replacing the existing file.

Do not add authentication, integrations, secrets, database access, business services, domain-specific folder structure, or tests and lint tooling assigned to later tasks. Avoid duplicating lint configuration if the generator enables it; T1.04 owns the project lint and test setup.

## Validation

Install the generated dependencies, run the production build, and run TypeScript directly with `tsc --noEmit`. Report any check that cannot run. Review the final diff to ensure existing docs and skills remain unchanged.

## Alternatives considered

- Scaffolding directly in the repository root is shorter but risks generator collisions with the existing docs and README.
- Hand-writing the scaffold avoids generator side effects but can miss defaults or configuration expected by the selected framework release.

The temporary scaffold and selective merge is preferred because it keeps the framework-generated setup while protecting the existing project files.
