const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const oracle = require('../harness/oracle');

describe('Tier 1 - Feature Coverage: Overlapping Stat Cards', () => {
  const ctx = new TestContext();
  const dom = ctx.renderDOM();
  const stats = oracle.getStats();

  it('SO-01: positions stat section with negative top margin overlapping the hero canvas', () => {
    const section = DOMHelper.assertExists(dom, '.stat-overlap-section', 'Stat overlap section must exist');
    const classes = DOMHelper.getAttr(section, 'class') || '';
    assert.ok(
      classes.includes('-mt-14') || classes.includes('-mt-20'),
      `Stat section must have negative margin class (-mt-14 or -mt-20), got "${classes}"`
    );
    assert.ok(
      classes.includes('z-20') || classes.includes('relative'),
      'Stat section must have elevated z-index for overlapping visibility'
    );
  });

  it('SO-02: wraps cards in gradient border container with rounded squircle geometry', () => {
    const cards = DOMHelper.assertCountAtLeast(dom, '.stat-card', stats.length);
    for (const card of cards) {
      const classes = DOMHelper.getAttr(card, 'class') || '';
      assert.ok(
        classes.includes('p-[1.5px]') || classes.includes('border'),
        'Stat card wrapper must have 1.5px gradient border padding or border styling'
      );
      assert.ok(
        classes.includes('rounded-[26px]') || classes.includes('rounded-3xl') || classes.includes('rounded-2xl'),
        'Stat card wrapper must have rounded border geometry'
      );
    }
  });

  it('SO-03: renders tabular numerals (tabular-nums) preventing layout reflow during animation', () => {
    const figures = DOMHelper.assertCountAtLeast(dom, '.stat-figure', stats.length);
    for (const fig of figures) {
      const classes = DOMHelper.getAttr(fig, 'class') || '';
      assert.ok(
        classes.includes('tabular-nums'),
        'Stat figure must apply tabular-nums font property for numerical stability'
      );
    }
  });

  it('SO-04: renders authentic metrics and descriptive labels', () => {
    const cards = DOMHelper.assertCountAtLeast(dom, '.stat-card', 4);
    const cardTexts = Array.from(cards).map(c => DOMHelper.getText(c));

    for (const s of stats) {
      const match = cardTexts.find(t => t.includes(s.value) && t.includes(s.label));
      assert.ok(
        match,
        `Stat cards must include metric ${s.value} (${s.label})`
      );
    }
  });

  it('SO-05: incorporates visual progress indicators / completion meters inside cards', () => {
    const progressBars = DOMHelper.assertCountAtLeast(dom, '.stat-progress-bar', stats.length);
    for (const bar of progressBars) {
      const fill = bar.querySelector('.stat-progress-fill');
      assert.ok(fill, 'Stat progress bar must contain fill element');
      const fillClasses = DOMHelper.getAttr(fill, 'class') || '';
      assert.ok(
        fillClasses.includes('bg-cyan') || fillClasses.includes('bg-blue'),
        'Progress fill must use brand cyan or azure accent color'
      );
    }
  });
});
