class TestReporter {
  constructor() {
    this.results = [];
    this.startTime = Date.now();
  }

  record(tier, suite, testName, passed, error = null, durationMs = 0) {
    this.results.push({
      tier,
      suite,
      testName,
      passed,
      error: error ? error.message || String(error) : null,
      durationMs
    });
  }

  getSummary() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.passed).length;
    const failed = total - passed;
    const durationMs = Date.now() - this.startTime;

    const tierStats = {};
    for (const r of this.results) {
      if (!tierStats[r.tier]) {
        tierStats[r.tier] = { total: 0, passed: 0, failed: 0 };
      }
      tierStats[r.tier].total++;
      if (r.passed) tierStats[r.tier].passed++;
      else tierStats[r.tier].failed++;
    }

    return { total, passed, failed, durationMs, tierStats };
  }

  printConsoleReport() {
    const summary = this.getSummary();
    console.log('\n======================================================================');
    console.log('       VISION CORE CONSULTING — 4-TIER E2E TEST EXECUTION REPORT       ');
    console.log('======================================================================');

    const tiers = Object.keys(summary.tierStats).sort();
    for (const tier of tiers) {
      const stats = summary.tierStats[tier];
      const icon = stats.failed === 0 ? '✔' : '✖';
      console.log(`\n${icon} ${tier.toUpperCase()}: ${stats.passed}/${stats.total} passed`);
      const suiteResults = this.results.filter(r => r.tier === tier);
      for (const res of suiteResults) {
        const itemIcon = res.passed ? '  ✓' : '  ✗';
        console.log(`${itemIcon} [${res.suite}] ${res.testName} (${res.durationMs}ms)`);
        if (!res.passed) {
          console.log(`      Error: ${res.error}`);
        }
      }
    }

    console.log('\n----------------------------------------------------------------------');
    console.log(`Total: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed} | Duration: ${summary.durationMs}ms`);
    console.log('======================================================================\n');
  }

  generateMarkdownReport() {
    const summary = this.getSummary();
    let md = `# E2E Test Suite Execution Report\n\n`;
    md += `**Execution Timestamp**: ${new Date().toISOString()}\n`;
    md += `**Overall Status**: ${summary.failed === 0 ? 'PASSED (100%)' : 'FAILED'}\n`;
    md += `**Total Tests**: ${summary.total} | **Passed**: ${summary.passed} | **Failed**: ${summary.failed}\n\n`;

    md += `## Tier Summary Matrix\n\n`;
    md += `| Tier | Category | Tests | Passed | Failed | Status |\n`;
    md += `|------|----------|-------|--------|--------|--------|\n`;
    for (const [tier, stats] of Object.entries(summary.tierStats)) {
      const statusBadge = stats.failed === 0 ? '✅ PASS' : '❌ FAIL';
      md += `| ${tier} | Core Testing | ${stats.total} | ${stats.passed} | ${stats.failed} | ${statusBadge} |\n`;
    }

    md += `\n## Detailed Test Results\n\n`;
    for (const res of this.results) {
      const mark = res.passed ? '✅' : '❌';
      md += `- ${mark} **[${res.tier}]** \`${res.suite}\`: ${res.testName} (${res.durationMs}ms)\n`;
      if (!res.passed) {
        md += `  - *Failure*: \`${res.error}\`\n`;
      }
    }

    return md;
  }
}

module.exports = TestReporter;
