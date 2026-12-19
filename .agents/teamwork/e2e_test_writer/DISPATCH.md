# Dispatch for E2E Test Writer: Requirement-Driven Opaque-Box Test Suite

**Assigned Directory**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/e2e_test_writer
**Original Request**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/ORIGINAL_REQUEST.md
**Project Plan**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/PROJECT.md
**Target Application Directory**: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild

## Mission & Requirements
Build a comprehensive, requirement-driven, opaque-box test suite derived strictly from `ORIGINAL_REQUEST.md` and user specifications (NOT implementation internals).

### Test Suite Structure (4 Tiers)
1. **Tier 1 - Feature Coverage (>=5 tests per feature)**:
   - Top utility bar (presence, contact anchors, social links).
   - Sticky glassmorphic header (navigation links, logo, mobile drawer toggle).
   - Hero section (dark aurora theme, title typography, CTA buttons, floating perspective showcase).
   - Overlapping stat cards (tabular figures, labels, progress indicators).
   - Multi-column footer (company details, quick links, service catalog, copyright bar, back-to-top).
   - 9 required routes (`/`, `/about`, `/teams`, `/services`, `/portfolio`, `/training`, `/insights`, `/careers`, `/contact`) and dynamic subroutes.
2. **Tier 2 - Boundary & Corner Cases (>=5 per feature)**:
   - Viewport boundary testing (320px compact mobile, 375px mobile, 768px tablet, 1024px desktop, 1440px wide).
   - Route fallbacks (invalid slugs, 404 handler, case-insensitivity, deep linking).
   - Form boundary inputs (empty fields, malformed emails, short messages, boundary character counts).
3. **Tier 3 - Cross-Feature Combinations (Pairwise Coverage)**:
   - Navigation between dynamic routes with scroll position reset (<ScrollToTop />).
   - Mobile drawer navigation closing on route change.
   - Contact form navigation and mailto fallback trigger.
4. **Tier 4 - Real-World Application Scenarios (>= 5 scenarios)**:
   - End-to-end prospective client journey (Home -> Services -> Service Detail -> Contact enquiry).
   - Trainee journey (Home -> Training Programs -> Training Detail -> Enroll/Enquiry).
   - Job seeker journey (Home -> About -> Careers -> View open role).
   - Investor/partner diligence (Home -> Teams -> Portfolio case study review).
   - Complete production build validation (`dist/index.html` presence, asset link verification, zero broken chunks).

### Deliverables
1. Write test suite files into a standalone test harness directory (e.g., `tests/e2e` in workspace or `vcc_rebuild/tests/e2e`).
2. Provide a self-contained executable runner command (e.g. `node run_e2e_tests.js` or `npm test`).
3. Create `TEST_INFRA.md` at `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/TEST_INFRA.md`.
4. Create `TEST_READY.md` at `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/TEST_READY.md`.
5. Write your complete handoff report to `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/e2e_test_writer/handoff.md`.
6. Notify orchestrator via `send_message` when done.


## 2026-10-15T12:50:46Z
You are the E2E Test Writer for Vision Core Consulting rebuild.
Read:
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/ORIGINAL_REQUEST.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/PROJECT.md
- /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/e2e_test_writer/DISPATCH.md

Your working directory is:
/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/e2e_test_writer

Your mission:
Design and implement an opaque-box, requirement-driven E2E test suite across 4 Tiers:
- Tier 1: Feature Coverage (>=5 tests per feature across all core features/routes)
- Tier 2: Boundary & Corner Cases (>=5 per feature)
- Tier 3: Cross-Feature Combinations (pairwise interactions)
- Tier 4: Real-World Application Scenarios (>=5 full user journeys)

Build an executable test runner script that can run against the application and verify all requirements.
Create:
1. /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/TEST_INFRA.md
2. /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/TEST_READY.md
3. Update your progress.md and deliver your handoff report to:
   /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/e2e_test_writer/handoff.md

When done, message the orchestrator via send_message.
