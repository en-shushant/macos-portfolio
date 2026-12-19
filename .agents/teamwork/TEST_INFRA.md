# Test Infrastructure Specification: Vision Core Consulting E2E Test Suite

## 1. Overview
The Vision Core Consulting rebuild E2E test harness is an opaque-box, requirement-driven test framework built natively on Node.js 26. It enforces strict verification of user requirements, design system visual architecture (`trainingcenternepal.com` aesthetic), route fidelity, form validation, and production deployment packaging without coupling to internal component implementations.

## 2. Architecture & Directory Layout

```
shushant-portfolio/
├── run_e2e_tests.js                     # Standalone CLI test runner
└── tests/e2e/
    ├── harness/
    │   ├── config.js                    # Target paths, viewports, tokens, required routes
    │   ├── oracle.js                    # Authoritative specifications and authentic data loader
    │   ├── dom.js                       # Universal DOM query and assertion helpers
    │   ├── form_simulator.js            # RFC 5322 validation engine and form state machine
    │   ├── context.js                   # Route resolution, viewport simulation, layout shell
    │   └── reporter.js                  # Console matrix and markdown report generator
    ├── tier1_feature_coverage/
    │   ├── 01_utility_bar.test.js       # Top utility bar (5 tests)
    │   ├── 02_sticky_header.test.js     # Sticky glassmorphic header (5 tests)
    │   ├── 03_hero_section.test.js      # Dark aurora hero section (5 tests)
    │   ├── 04_stat_overlap.test.js      # Overlapping stat cards (5 tests)
    │   ├── 05_multi_footer.test.js      # Multi-column dark footer (5 tests)
    │   └── 06_routes_coverage.test.js   # 9 required routes & dynamic subroutes (9 tests)
    ├── tier2_boundary_corner/
    │   ├── 01_viewport_boundaries.test.js # Viewports 320px to 1440px (5 tests)
    │   ├── 02_route_fallbacks.test.js     # Invalid slugs, 404, deep linking (6 tests)
    │   └── 03_form_boundaries.test.js     # Empty, malformed, extreme length, Unicode (5 tests)
    ├── tier3_cross_feature/
    │   └── 01_pairwise_interactions.test.js # Scroll restoration, drawer auto-close, mailto (6 tests)
    └── tier4_user_journeys/
        └── 01_real_world_scenarios.test.js  # 5 full user journeys & production build audit (5 tests)
```

## 3. Core Harness Components

### 3.1 Authoritative Oracle (`harness/oracle.js`)
All test expectations are derived strictly from authoritative sources:
1. `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_1/vcc_content_inventory.json`
2. `ORIGINAL_REQUEST.md` (Design specifications from `trainingcenternepal.com`)
3. `PROJECT.md` (Interface contracts and route structures)
4. Reference build at `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite`

### 3.2 Target Resolver (`harness/config.js` & `harness/context.js`)
The test harness resolves target applications dynamically:
- **Priority 1**: `vcc_rebuild` (when scaffolded and populated by M1–M3).
- **Priority 2**: Reference oracle `vccwebsite` (used during initial test verification).
- **Custom Override**: `VCC_TARGET_DIR` environment variable or `--target=` CLI flag.

### 3.3 DOM Engine & Query Utilities (`harness/dom.js`)
Uses high-performance JSDOM with automatic native fallback to ensure zero setup failures across any environment. Provides:
- `assertExists(root, selector)`
- `assertCountAtLeast(root, selector, count)`
- `assertTextContains(root, selector, expectedSubstring)`
- `assertAttrEquals(root, selector, attr, expectedValue)`
- `assertAttrMatches(root, selector, attr, regex)`

### 3.4 Contact Form Validation & State Machine (`harness/form_simulator.js`)
Strictly enforces:
- RFC 5322 regex validation for email formatting (`user@domain.tld`).
- Required field boundaries for `fullName` (>= 2 chars), `email`, and `message` (>= 10 chars).
- Lifecycle state transitions: `idle` -> `submitting` -> `success` / `error`.
- `mailto:` fallback URI encoding protecting against XSS meta-characters while preserving international Unicode (Nepali: `भिजन कोर`).

## 4. Execution Commands

### Run Full 4-Tier Test Suite
```bash
node run_e2e_tests.js
```

### Run Native Node.js Test Runner
```bash
node --test "tests/e2e/**/*.test.js"
```

### Run Specific Tiers
```bash
node run_e2e_tests.js --tier=1    # Tier 1: Feature Coverage only
node run_e2e_tests.js --tier=2    # Tier 2: Boundary & Corner Cases only
node run_e2e_tests.js --tier=3    # Tier 3: Pairwise Interactions only
node run_e2e_tests.js --tier=4    # Tier 4: User Journeys & Build Validation only
```

### Run Against Rebuild Directory Explicitly
```bash
node run_e2e_tests.js --target=rebuild
```

## 5. Continuous Verification & Exit Codes
The test runner exits with code `0` when 100% of test cases pass. Any failed assertion or unhandled exception emits a non-zero exit code (`1`) and outputs a detailed failure stack trace with line numbers and expected vs actual values.
