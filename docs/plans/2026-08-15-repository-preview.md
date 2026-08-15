# Repository Preview Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add an in-drawer GitHub repository preview with README content and a reliable return path to the existing plugin market list.

**Architecture:** Keep search and detail state in `MarketPanel`, fetch repository details lazily from GitHub, and render a safe dependency-free Markdown subset as React elements. Preserve the list scroll offset across the internal view transition and keep install/external-GitHub actions available in both views.

**Tech Stack:** React 18, browser Fetch API, GitHub REST API, DSH `shell.overlay`, Node test runner, JSDOM, tsdown.

---

### Task 1: Detail data helpers

**Files:**
- Modify: `src/client.js`
- Test: `test/client.test.mjs`

**Step 1: Write failing helper tests**

Add tests for repository path validation, GitHub metadata normalization, README relative-link resolution, image-host restrictions, unsafe URL rejection, and safe Markdown block parsing.

**Step 2: Run the focused tests**

Run: `node --test test/client.test.mjs`

Expected: FAIL because the exported detail helpers do not exist.

**Step 3: Implement minimal helpers**

Add exported pure helpers plus `fetchRepositoryDetail(item)` and `fetchRepositoryReadme(fullName, defaultBranch)`. Encode owner and repository path segments, distinguish README 404 from other failures, and never emit raw HTML.

**Step 4: Re-run the focused tests**

Run: `node --test test/client.test.mjs`

Expected: PASS for helper tests and all existing tests.

### Task 2: List/detail view state

**Files:**
- Modify: `src/client.js`
- Test: `test/client.test.mjs`

**Step 1: Add a failing store/state regression test**

Test that opening/closing the market still uses the existing store contract and that detail selection does not alter the install prompt input.

**Step 2: Implement the detail transition**

Add selected-item, detail loading/error/data, request sequence, body ref, and saved scroll offset state. Make the repository title and “预览” action open details. Add back and retry controls, and restore scroll position after returning.

**Step 3: Render detail content**

Render metadata chips, description, README, external GitHub, and install actions. Keep the overlay close behavior unchanged.

**Step 4: Run tests**

Run: `npm test`

Expected: all tests pass and `lib/client.js` registers through the DSH loader.

### Task 3: Styling and documentation

**Files:**
- Modify: `src/client.js`
- Modify: `README.md`
- Modify: `docs/images/market-panel.svg`
- Modify: `package.json`
- Modify: `package-lock.json`

**Step 1: Add cohesive detail styles**

Extend the current DSH dark drawer with a sticky back header, compact metadata grid, topic chips, readable README typography, code blocks, and accessible focus states.

**Step 2: Update documentation and preview image**

Document repository preview behavior and update the market-panel SVG to show the list-to-detail affordance.

**Step 3: Bump the minor version**

Change `0.2.1` to `0.3.0`, because repository preview is a backwards-compatible feature.

### Task 4: Package and live verification

**Files:**
- Generated: `lib/client.js`
- Generated: `lib/client.js.map`
- Generated: `hydrogenoxide18-dsh-plugin-market-0.3.0.tgz`

**Step 1: Run release checks**

Run: `npm test`, `npm pack --json`, and `git diff --check`.

Expected: all tests pass; the tarball contains Host, Client, patch, README, and license files.

**Step 2: Install the local tarball into a backed-up Web profile**

Use pnpm 10.17.0 for the existing profile store, run `dsh plugin --profile web add <tarball>`, dump the composition, and restart `dsh web`.

**Step 3: Verify the GUI**

Open the plugin market, select a result, confirm metadata/README, use “返回插件市场”, and confirm the result list is restored.

**Step 4: Commit and merge**

Commit the implementation on `feature/repository-preview`, fast-forward `main`, push GitHub, and prepare the npm `0.3.0` publish handoff.
