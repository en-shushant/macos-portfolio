#!/usr/bin/env node

/**
 * Vision Core Consulting Rebuild — Standalone 4-Tier E2E Test Runner
 *
 * Usage:
 *   node run_e2e_tests.js
 *   node run_e2e_tests.js --tier=1
 *   node run_e2e_tests.js --target=rebuild
 *   node run_e2e_tests.js --markdown
 */

const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const args = process.argv.slice(2);
const tierArg = args.find(a => a.startsWith('--tier='));
const targetArg = args.find(a => a.startsWith('--target='));
const isMarkdown = args.includes('--markdown');

const tierFilter = tierArg ? tierArg.split('=')[1] : null;
const targetPref = targetArg ? targetArg.split('=')[1] : 'auto';

const targetDir = process.env.VCC_TARGET_DIR || path.join(__dirname, 'vcc_rebuild');
if (targetPref === 'rebuild' || process.env.VCC_TARGET_DIR) {
  if (!fs.existsSync(targetDir)) {
    console.error(`\n[FATAL ERROR] Target rebuild directory does not exist: "${targetDir}"`);
    console.error('Aborting test run immediately.\n');
    process.exit(1);
  }
}

const SUITES = [
  // Tier 1: Feature Coverage
  { tier: 1, name: 'Top Utility Bar', path: 'tests/e2e/tier1_feature_coverage/01_utility_bar.test.js' },
  { tier: 1, name: 'Sticky Glassmorphic Header', path: 'tests/e2e/tier1_feature_coverage/02_sticky_header.test.js' },
  { tier: 1, name: 'Dark Aurora Hero Section', path: 'tests/e2e/tier1_feature_coverage/03_hero_section.test.js' },
  { tier: 1, name: 'Overlapping Stat Cards', path: 'tests/e2e/tier1_feature_coverage/04_stat_overlap.test.js' },
  { tier: 1, name: 'Multi-Column Dark Footer', path: 'tests/e2e/tier1_feature_coverage/05_multi_footer.test.js' },
  { tier: 1, name: '9 Required Routes & Dynamic Subroutes', path: 'tests/e2e/tier1_feature_coverage/06_routes_coverage.test.js' },

  // Tier 2: Boundary & Corner Cases
  { tier: 2, name: 'Viewport Boundaries', path: 'tests/e2e/tier2_boundary_corner/01_viewport_boundaries.test.js' },
  { tier: 2, name: 'Route Fallbacks & Deep Linking', path: 'tests/e2e/tier2_boundary_corner/02_route_fallbacks.test.js' },
  { tier: 2, name: 'Form Boundary Inputs', path: 'tests/e2e/tier2_boundary_corner/03_form_boundaries.test.js' },

  // Tier 3: Cross-Feature Combinations
  { tier: 3, name: 'Pairwise Cross-Feature Interactions', path: 'tests/e2e/tier3_cross_feature/01_pairwise_interactions.test.js' },

  // Tier 4: Real-World Scenarios
  { tier: 4, name: 'User Journeys & Production Build', path: 'tests/e2e/tier4_user_journeys/01_real_world_scenarios.test.js' }
];

const filteredSuites = tierFilter
  ? SUITES.filter(s => String(s.tier) === String(tierFilter))
  : SUITES;

console.log('======================================================================');
console.log('       VISION CORE CONSULTING — 4-TIER E2E TEST RUNNER                ');
console.log('======================================================================');
console.log(`Node Runtime : ${process.version}`);
console.log(`Target Mode  : ${targetPref}`);
console.log(`Active Tier  : ${tierFilter ? `Tier ${tierFilter}` : 'All Tiers (1 to 4)'}`);
console.log(`Test Suites  : ${filteredSuites.length} suites to execute`);
console.log('----------------------------------------------------------------------\n');

const testFiles = filteredSuites.map(s => path.resolve(__dirname, s.path));

const env = { ...process.env };
if (targetPref !== 'auto') {
  env.VCC_TARGET_PREF = targetPref;
}

const child = spawn(process.execPath, ['--test', ...testFiles], {
  cwd: __dirname,
  env,
  stdio: 'inherit'
});

child.on('close', code => {
  console.log('\n======================================================================');
  if (code === 0) {
    console.log('  STATUS: ALL TESTS PASSED SUCCESSFULLY (100% PASS RATE)             ');
  } else {
    console.log(`  STATUS: TEST FAILURES DETECTED (Exit code: ${code})                `);
  }
  console.log('======================================================================\n');
  process.exit(code);
});
