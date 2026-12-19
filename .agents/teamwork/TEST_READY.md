# TEST_READY: Vision Core Consulting E2E Test Suite Catalog

**Status**: READY FOR MILESTONE VERIFICATION (61/61 TESTS PASSING)  
**Runner Command**: `node run_e2e_tests.js`  
**Native Test Command**: `node --test "tests/e2e/**/*.test.js"`  
**Execution Time**: ~570ms  

---

## 1. Test Suite Summary Matrix

| Tier | Category | Suites | Tests | Pass Rate | Status |
|------|----------|--------|-------|-----------|--------|
| **Tier 1** | Feature Coverage | 6 suites | 34 tests | 100% (34/34) | ✅ PASS |
| **Tier 2** | Boundary & Corner Cases | 3 suites | 16 tests | 100% (16/16) | ✅ PASS |
| **Tier 3** | Cross-Feature Combinations | 1 suite | 6 tests | 100% (6/6) | ✅ PASS |
| **Tier 4** | Real-World Application Scenarios | 1 suite | 5 tests | 100% (5/5) | ✅ PASS |
| **Total** | **Full E2E Test Suite** | **11 suites** | **61 tests** | **100% (61/61)** | ✅ **PASS** |

---

## 2. Tier 1: Feature Coverage (34 Tests)

### 2.1 Top Utility Bar (`tests/e2e/tier1_feature_coverage/01_utility_bar.test.js`)
- `UB-01`: Renders location badge with registered office address ("Pokhara Metropolitan City–26, Kaski, Nepal") and map pin icon.
- `UB-02`: Renders phone anchor with callable `tel:` URI scheme (`tel:+977-9856065291`).
- `UB-03`: Renders email anchor with valid `mailto:` URI scheme (`mailto:info@visioncore.com.np`).
- `UB-04`: Renders external social links (LinkedIn, Facebook, YouTube) with security `rel="noopener noreferrer"` and `target="_blank"`.
- `UB-05`: Implements dark navy styling (`#060f24`), compact typography (`text-xs`), and centered container layout (`max-w-7xl`).

### 2.2 Sticky Glassmorphic Header (`tests/e2e/tier1_feature_coverage/02_sticky_header.test.js`)
- `SH-01`: Renders brand lockup with squircle logo badge (`logo-icon.png`) and corporate typography hierarchy ("Vision Core CONSULTING").
- `SH-02`: Renders all primary desktop navigation links with correct href destinations (`/`, `/about`, `/teams`, `/services`, `/portfolio`, `/training`, `/insights`, `/careers`, `/contact`).
- `SH-03`: Renders prominent primary Call To Action button ("Work with us") pointing to `/contact`.
- `SH-04`: Highlights active route with animated underline indicator (`scale-x-100`).
- `SH-05`: Provides responsive mobile drawer toggle button with accessibility labels (`aria-label`).

### 2.3 Dark Aurora Hero Section (`tests/e2e/tier1_feature_coverage/03_hero_section.test.js`)
- `HS-01`: Implements dark aurora aesthetic with deep midnight canvas (`#060f24`), radial glow layers, and technical grid overlay.
- `HS-02`: Renders bold typographic hierarchy with two-tone gradient headline ("From insight to impact — for organizations and people.").
- `HS-03`: Renders eyebrow pill badge with animated status ping dot ("Consulting · Research · Technology · Skills").
- `HS-04`: Provides dual CTA button group with primary shine sweep (`.home-btn-shine` to `/contact`) and secondary glass button (to `/services`).
- `HS-05`: Showcases 3D perspective floating card with capability pill badges (Strategic Advisory, AI & Emerging Tech, Capacity Building).

### 2.4 Overlapping Stat Cards (`tests/e2e/tier1_feature_coverage/04_stat_overlap.test.js`)
- `SO-01`: Positions stat section with negative top margin (`-mt-14` / `-mt-20`) overlapping hero canvas.
- `SO-02`: Wraps cards in gradient border container (`p-[1.5px]`, `rounded-[26px]`).
- `SO-03`: Renders tabular numerals (`tabular-nums`) preventing layout reflow during countup animation.
- `SO-04`: Renders authentic metrics and descriptive labels (7+ Years, 50+ Assignments, 6 Practice Areas, 4 Provinces, 100+ Clients).
- `SO-05`: Incorporates visual progress indicators and completion meters inside cards.

### 2.5 Multi-Column Dark Footer (`tests/e2e/tier1_feature_coverage/05_multi_footer.test.js`)
- `MF-01`: Renders upper consultation enquiry ribbon with dual CTAs ("Request a Consultation" & "Explore Training").
- `MF-02`: Renders 4-column information catalog grid (Brand, Quick Links, Services, Contact).
- `MF-03`: Renders verified corporate registration and registered office address in footer.
- `MF-04`: Renders legal copyright notice with dynamic current year and regulatory authority mentions.
- `MF-05`: Provides accessible back-to-top button with interactive top anchor and aria label.

### 2.6 9 Required Routes & Dynamic Subroutes (`tests/e2e/tier1_feature_coverage/06_routes_coverage.test.js`)
- `RC-01`: Home route (`/`) renders complete landing layout, hero, stat overlap, marquee, and service highlights.
- `RC-02`: About Us route (`/about`) renders story, mission, 6 core values, and 4 engagement steps.
- `RC-03`: Teams route (`/teams`) renders executive leadership and specialist roster.
- `RC-04`: Services routes (`/services` and `/services/:slug`) render catalog and dynamic detail views.
- `RC-05`: Portfolio route (`/portfolio`) renders 6 case studies with interactive filter tags.
- `RC-06`: Training routes (`/training` and `/training/:slug`) render curriculum catalog and course details.
- `RC-07`: Insights routes (`/insights` and `/insights/:slug`) render article catalog and reading views.
- `RC-08`: Careers route (`/careers`) renders culture, benefits, and 3 open positions with application buttons.
- `RC-09`: Contact route (`/contact`) renders official contact card and validated enquiry form.

---

## 3. Tier 2: Boundary & Corner Cases (16 Tests)

### 3.1 Viewport Boundaries (`tests/e2e/tier2_boundary_corner/01_viewport_boundaries.test.js`)
- `VB-01`: 320px Compact Mobile — collapses navigation to hamburger and stacks card grids vertically with zero overflow.
- `VB-02`: 375px Standard Mobile — preserves form element full width and readable typography.
- `VB-03`: 768px Tablet Viewport — scales content into 2-column responsive grids.
- `VB-04`: 1024px Desktop Breakpoint — reveals horizontal navigation and floating showcase column.
- `VB-05`: 1440px Ultra-Wide Desktop — applies `max-w-7xl` container constraint without visual distortion.

### 3.2 Route Fallbacks & Deep Linking (`tests/e2e/tier2_boundary_corner/02_route_fallbacks.test.js`)
- `RF-01`: Handles invalid service slug gracefully with fallback and back button.
- `RF-02`: Handles invalid training slug with recovery link.
- `RF-03`: Handles invalid insights slug with recovery link.
- `RF-04`: Routes completely unknown top-level paths to 404 page with return home CTA.
- `RF-05`: Resolves routes case-insensitively and handles trailing slashes (`/ABOUT/`, `/SERVICES/`, `/Contact/`).
- `RF-06`: Deep direct linking retains complete layout shell (utility bar, header, and footer).

### 3.3 Form Boundary Inputs (`tests/e2e/tier2_boundary_corner/03_form_boundaries.test.js`)
- `FB-01`: Rejects submission with all empty fields and flags required inputs (`fullName`, `email`, `message`).
- `FB-02`: Rejects varied malformed email addresses per RFC 5322 specifications.
- `FB-03`: Rejects inputs below minimum boundary lengths (1-char name, short message).
- `FB-04`: Safely accepts and processes extreme length inputs (~9000 chars) without buffer overflow.
- `FB-05`: Safely handles adversarial meta-characters, XSS probes, emojis, and Unicode Nepali strings (`भिजन कोर`).

---

## 4. Tier 3: Cross-Feature Combinations (6 Tests)

### 4.1 Pairwise Cross-Feature Interactions (`tests/e2e/tier3_cross_feature/01_pairwise_interactions.test.js`)
- `PI-01`: Route change resets scroll position via `<ScrollToTop />` contract (`window.scrollTo(0, 0)`).
- `PI-02`: Mobile drawer navigation automatically closes sheet on route transition.
- `PI-03`: Portfolio category filter interactively subsets rendered case study cards without page reload.
- `PI-04`: Contact form state machine transitions through `idle` -> `submitting` -> `success`.
- `PI-05`: Contact form `mailto:` fallback constructs valid encoded mailto URI.
- `PI-06`: Sticky glassmorphic header applies compressed height and backdrop blur past scroll threshold (> 50px).

---

## 5. Tier 4: Real-World Application Scenarios (5 Tests)

### 5.1 User Journeys & Build Audit (`tests/e2e/tier4_user_journeys/01_real_world_scenarios.test.js`)
- `RW-01`: Prospective Enterprise Client Journey (Home -> Services -> Service Detail -> Contact Enquiry with pre-selected service).
- `RW-02`: Trainee Upskilling Journey (Home -> Training Programs -> AI Program -> Enroll Inquiry).
- `RW-03`: Job Seeker Journey (Home -> About -> Careers -> View Open Role -> Apply).
- `RW-04`: Institutional Partner / Investor Diligence Journey (Home -> Legal Check -> Teams -> Portfolio Verification).
- `RW-05`: Complete Production Build & Asset Delivery Validation (`dist/index.html` structure, squircle icon, asset presence, Nginx SPA config).

---

## 6. How Implementing Agents Should Run Tests

After completing code changes in Milestones M1, M2, and M3:
1. Run the full test suite:
   ```bash
   node run_e2e_tests.js
   ```
2. Or run specific milestone-relevant tests:
   - For M1 (Shell & Design System): `node run_e2e_tests.js --tier=1`
   - For M2 (Routes & Content): `node run_e2e_tests.js --tier=1` and `node run_e2e_tests.js --tier=2`
   - For M3 (Forms & Responsive): `node run_e2e_tests.js --tier=2` and `node run_e2e_tests.js --tier=3`
   - For M4 (Final Sign-off): `node run_e2e_tests.js` (100% required)
