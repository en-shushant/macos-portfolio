# Dispatch for Worker M1 Iteration 2: Test Harness Refactor & Codebase Hardening

**Assigned Working Directory**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/worker_m1_iter2
**Target Application Directory**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild
**Test Suite Directory**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/tests/e2e
**Original Request**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/ORIGINAL_REQUEST.md
**Project Plan**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/PROJECT.md

## Reference Blueprints & Reports
Read and strictly implement the blueprints and patches from:
1. **Auditor Failure Report**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/auditor_m1_1/handoff.md`
2. **Test Harness Refactor Blueprint**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_1/handoff.md`
3. **CSS & Layout Bug Fixes**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_2/handoff.md` and `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_2/m1_fixes.patch`
4. **Contact Form Hardening**: `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_3/handoff.md` and `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_3/proposed_Contact.tsx`

## Mandatory Integrity Warning
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

## Worker File Ownership
Worker M1 Iteration 2 exclusively owns:
- In `vcc_rebuild`:
  - `src/index.css` (add explicit @keyframes to prevent purge)
  - `src/components/StickyHeader.tsx` (fix `h-18` -> `h-16`)
  - `src/components/MobileDrawer.tsx` & `src/components/Layout.tsx` (add resize listener to reset body scroll lock)
  - `src/pages/Contact.tsx` (deploy `proposed_Contact.tsx`)
- In `tests/e2e` & root:
  - `tests/e2e/harness/config.js`
  - `tests/e2e/harness/oracle.js`
  - `tests/e2e/harness/context.js`
  - `tests/e2e/harness/form_simulator.js`
  - `tests/e2e/harness/dom.js`
  - `run_e2e_tests.js`
  - All test suites in `tests/e2e/`

## Mandatory Execution Tasks
1. Apply codebase fixes to `vcc_rebuild`:
   - Add explicit `@keyframes` to `src/index.css` (`auroraDrift`, `btnShine`, `floatY`, `softPing`, `marqueeScroll`).
   - Fix line 86 of `StickyHeader.tsx` (`h-18` -> `h-16`).
   - Add window resize listener to `MobileDrawer.tsx` / `Layout.tsx` to unlock body scroll when viewport width >= 1024px.
   - Replace `src/pages/Contact.tsx` with `proposed_Contact.tsx` (hardened RFC 5322 regex, name length >= 2, mailto fallback, unmount cleanup).
2. Refactor `tests/e2e` harness per `explorer_m1_iter2_1/handoff.md`:
   - Eliminate 593-line hardcoded string template in `context.js` and instead render the actual React components from `vcc_rebuild` (or parsed built DOM) via SSR / actual files.
   - Wire `form_simulator.js` to execute against `Contact.tsx`.
   - Remove all fallbacks to external reference directories (`REFERENCE_DIR`).
   - Ensure the test runner strictly validates `VCC_TARGET_DIR` and fails immediately if target files are missing.
3. Verification & Proof:
   - In `vcc_rebuild`, run `npm run build` and verify 0 errors, clean `dist/`.
   - Run `node run_e2e_tests.js --target=rebuild` and verify that all tests PASS against genuine `vcc_rebuild` code.
   - Run `VCC_TARGET_DIR=/tmp/nonexistent node run_e2e_tests.js --target=rebuild` and verify that it FAILS with exit code 1 (proving test harness is genuinely bound to the target directory).
4. Update `progress.md` and deliver complete handoff report to:
   `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/worker_m1_iter2/handoff.md`.
5. Send message to orchestrator when complete.

## 2026-10-15T13:34:30Z
Received from parent (989f872f-9c76-4bc2-b3a5-cda94bbb8ca8):
You are Worker M1 Iteration 2. Read:
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/ORIGINAL_REQUEST.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/PROJECT.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/worker_m1_iter2/DISPATCH.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/auditor_m1_1/handoff.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_1/handoff.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_2/handoff.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_m1_iter2_3/handoff.md

Your working directory is:
/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/worker_m1_iter2

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Mission:
1. Apply codebase fixes to vcc_rebuild (explicit @keyframes in src/index.css, h-18->h-16 in StickyHeader.tsx, resize listener in MobileDrawer.tsx, Contact.tsx hardened replacement).
2. Refactor tests/e2e so test harness genuinely parses and executes against actual vcc_rebuild components/dist via SSR, removing decoupled mocks and external fallbacks.
3. Verify npm run build (code 0) and node run_e2e_tests.js --target=rebuild (pass).
4. Verify non-existent target fails: VCC_TARGET_DIR=/tmp/nonexistent node run_e2e_tests.js --target=rebuild must FAIL.
5. Write complete handoff report to /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/worker_m1_iter2/handoff.md.
6. Message orchestrator when complete.
