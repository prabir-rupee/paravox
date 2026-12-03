# Testing Tooling Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the lint, unit-test, end-to-end-test, and npm-script setup required by T1.04.

**Architecture:** Configure ESLint for Next.js and TypeScript, Vitest for synchronous React component tests, and Playwright Test for browser checks. Each runner gets a focused smoke test for the existing home page; Playwright starts a local Next.js development server and tests Chromium, Firefox, and WebKit.

**Tech Stack:** Next.js 16.5.0, ESLint 10, Vitest 4 with Vite 6, React Testing Library, jsdom 26, Playwright Test.

**Spec:** [2026-12-03-testing-tooling-design.md](../specs/2026-12-03-testing-tooling-design.md)

## Global Constraints

- Keep Next.js 16 and the existing scaffold configuration.
- Run ESLint with Node `^20.19.0 || ^22.13.0 || >=24.0.0`, as required by ESLint 10.
- Use ESLint flat config with the Next.js Core Web Vitals and TypeScript rules.
- Use Vitest for synchronous component tests; use Playwright for browser-level checks.
- Playwright must run Chromium, Firefox, and WebKit.
- Keep the initial home page as a placeholder and test only its visible heading and supporting text.
- Do not add product features, external-service tests, or CI workflows; CI belongs to T1.09.
- Keep existing `.gitignore` rules and README script documentation unless a directly related issue is found.

---

## File map

| File | Responsibility |
|---|---|
| `package.json` | Dev dependencies and the `typecheck`, `lint`, `test`, and `test:e2e` scripts |
| `package-lock.json` | Exact dependency resolution for npm |
| `eslint.config.mjs` | Next.js and TypeScript flat lint configuration |
| `vitest.config.mts` | React/jsdom setup and unit-test file selection |
| `tests/unit/page.test.tsx` | Unit smoke test for the placeholder page |
| `playwright.config.ts` | Local test server and three browser projects |
| `tests/e2e/home.spec.ts` | Browser smoke test for the placeholder page |
| `TASKS.md` | Mark T1.03 and T1.04 complete and T1.05 next after all checks pass |

## Task 1: Configure linting and TypeScript scripts

**Files:**
- Create: `eslint.config.mjs`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: the existing Next.js 16.5.0 app and TypeScript configuration.
- Produces: `npm run lint` and `npm run typecheck`.

- [ ] **Step 1: Install the Next.js lint dependencies**

Run:

```powershell
npm install --save-dev eslint@^10 eslint-config-next@16.5.0
```

Expected: npm updates `package.json` and `package-lock.json` without replacing the existing Next.js dependencies.

- [ ] **Step 2: Add the lint and typecheck scripts**

Run:

```powershell
npm pkg set "scripts.lint=eslint ." "scripts.typecheck=next typegen && tsc --noEmit"
```

Expected `scripts` entries:

```json
{
  "typecheck": "next typegen && tsc --noEmit",
  "lint": "eslint ."
}
```

Keep the existing `dev`, `build`, and `start` scripts.

- [ ] **Step 3: Create the ESLint flat config**

Create `eslint.config.mjs`:

```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
```

- [ ] **Step 4: Run lint and type checks**

Run:

```powershell
npm run lint
npm run typecheck
```

Expected: both commands exit successfully; `typecheck` generates Next.js route types before invoking TypeScript.

## Task 2: Configure Vitest and a unit smoke test

**Files:**
- Create: `vitest.config.mts`
- Create: `tests/unit/page.test.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: the page component at `src/app/page.tsx` and the `@/*` TypeScript alias.
- Produces: `npm test`, which runs unit tests once and excludes Playwright files.

- [ ] **Step 1: Install compatible Vitest and React testing dependencies**

Run:

```powershell
npm install --save-dev vitest@^4 vite@^6 @vitejs/plugin-react@^4 jsdom@^26 @testing-library/react @testing-library/dom vite-tsconfig-paths
```

Use Vitest 4 with Vite 6 and jsdom 26 to avoid introducing the newer Node.js runtime floor required by the current Vitest 5/jsdom 31 combination. Keep the existing `@types/node` dependency unless npm reports a peer-dependency incompatibility.

- [ ] **Step 2: Add the one-shot unit-test script**

Run:

```powershell
npm pkg set "scripts.test=vitest run"
```

- [ ] **Step 3: Write the home-page unit smoke test**

Create `tests/unit/page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "@/app/page";

test("renders the PARAVOX placeholder", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: "PARAVOX" }),
  ).toBeDefined();
  expect(screen.getByText("Private vault foundation")).toBeDefined();
});
```

- [ ] **Step 4: Configure Vitest**

Create `vitest.config.mts`:

```ts
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{ts,tsx}"],
  },
});
```

The explicit `include` prevents Vitest from attempting to execute Playwright end-to-end tests.

- [ ] **Step 5: Run the unit test and typecheck**

Run:

```powershell
npm test
npm run typecheck
```

Expected: the unit test passes and TypeScript checks the test and Vitest configuration without errors.

## Task 3: Configure Playwright and a browser smoke test

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/home.spec.ts`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: the Next.js `dev` script and the home page at `/`.
- Produces: `npm run test:e2e`, which starts the app and runs the same smoke test in Chromium, Firefox, and WebKit.

- [ ] **Step 1: Install Playwright Test**

Run:

```powershell
npm install --save-dev @playwright/test
```

- [ ] **Step 2: Add the end-to-end test script**

Run:

```powershell
npm pkg set "scripts.test:e2e=playwright test"
```

- [ ] **Step 3: Write the browser smoke test**

Create `tests/e2e/home.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("renders the PARAVOX placeholder", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: "PARAVOX" }),
  ).toBeVisible();
  await expect(page.getByText("Private vault foundation")).toBeVisible();
});
```

- [ ] **Step 4: Configure the local server and browser projects**

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
```

Using `reuseExistingServer: false` ensures the smoke test cannot accidentally reuse an unrelated process already listening on the configured port.

- [ ] **Step 5: Run the browser tests**

Run:

```powershell
npm run test:e2e
```

If Playwright reports that a browser executable is missing, install only the configured browsers and rerun:

```powershell
npx playwright install chromium firefox webkit
npm run test:e2e
```

Expected: the page heading and supporting text are visible in all three browser projects.

## Task 4: Run the complete T1.04 checks and update task status

**Files:**
- Modify: `TASKS.md`

**Interfaces:**
- Consumes: the scripts and configs created in Tasks 1–3.
- Produces: all T1.04 development checks runnable from npm.

- [ ] **Step 1: Run every configured check**

Run:

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

Expected: all commands exit successfully. The Playwright test covers all three configured browsers; the build verifies that the application remains production-buildable.

- [ ] **Step 2: Mark the completed tasks**

After all checks pass, update `TASKS.md`:

```markdown
**Current phase:** 1 · **Next task:** T1.05

- [x] T1.03 Create Next.js 16 app with strict TypeScript and Tailwind
- [x] T1.04 Set up lint, Vitest, Playwright and npm scripts
- [ ] T1.05 Create folder structure from the plan
```

Do not change T1.04 to `[x]` before its lint, type, unit, browser, and production-build checks pass.

- [ ] **Step 3: Review the final change set**

Run:

```powershell
git diff --check
git status --short
git diff --stat
```

Expected: no whitespace errors; changes are limited to the testing toolchain, its smoke tests, the task checklist, and the already-in-progress T1.03 scaffold. The existing README and `.gitignore` remain unchanged.
