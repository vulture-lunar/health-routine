const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'analytics.js'), 'utf8');
function harness(options = {}) {
  const tags = [];
  const listeners = {};
  const window = options.window || {};
  const document = {
    currentScript: { dataset: { linkPage: options.page || 'health', clarityProject: options.projectId ?? 'testproject123' } },
    createElement: () => ({ dataset: {} }),
    head: { append: tag => tags.push(tag) },
    addEventListener: (name, callback) => { (listeners[name] ||= []).push(callback); },
  };
  const context = vm.createContext({ window, document, location: { hostname: options.hostname || 'vulture-lunar.github.io' }, navigator: options.navigator || {}, URL, sessionStorage: options.sessionStorage });
  function run() { vm.runInContext(source, context); }
  run();
  const calls = () => Array.from(window.clarity?.q || [], args => Array.from(args));
  const clicks = () => calls().filter(call => call[0] === 'event' && call[1].endsWith('_클릭'));
  let lastLink;
  function activate({ type = 'click', button = 0, trusted = true, link = true } = {}) {
    const event = { type, button, isTrusted: trusted,
      target: { closest: () => link ? (lastLink = { href: 'https://www.cheonsirok.co.kr/products/reunion?utm_source=destiny_edit', dataset: { trackLink: 'fortune-product-reunion', trackName: '재회비책' } }) : null },
      preventDefault: () => { throw new Error('Navigation was blocked'); },
    };
    (listeners[type] || []).forEach(callback => callback(event));
  }
  return { tags, listeners, window, calls, clicks, activate, run, lastLink: () => lastLink };
}
test('loads the configured project once and records the correct page visit', () => {
  const h = harness();
  assert.equal(h.tags.length, 1);
  assert.equal(h.tags[0].src, 'https://www.clarity.ms/tag/testproject123');
  assert.deepEqual(h.calls().filter(c => c[0] === 'event'), [['event', '링크_백년탐구생활_방문']]);
});
test('fortune links use their own page and readable event names', () => {
  const h = harness({ page: 'fortune' }); h.activate();
  assert.deepEqual(h.clicks(), [['event', '링크_운명에디트_재회비책_클릭']]);
  assert.ok(h.calls().some(c => c[0] === 'set' && c[1] === 'link_page' && c[2] === 'fortune'));
});
test('one ordinary activation records one click without blocking navigation', () => {
  const h = harness(); h.activate(); assert.equal(h.clicks().length, 1);
});
test('middle click is counted only on auxclick; context menu is not counted', () => {
  const h = harness(); h.activate({ button: 1 }); h.activate({ type: 'auxclick', button: 1 });
  h.activate({ type: 'auxclick', button: 2 }); h.activate({ button: 2 });
  assert.equal(h.clicks().length, 1);
});
test('share controls and synthetic activations do not inflate product clicks', () => {
  const h = harness(); h.activate({ link: false }); h.activate({ trusted: false });
  assert.equal(h.clicks().length, 0);
});
test('loading the shared script twice does not duplicate visits or click handlers', () => {
  const h = harness(); h.run(); h.activate();
  assert.equal(h.tags.length, 1); assert.equal(h.listeners.click.length, 1);
  assert.equal(h.calls().filter(c => c[0] === 'event' && c[1].endsWith('_방문')).length, 1);
  assert.equal(h.clicks().length, 1);
});
test('local preview and privacy opt-outs send no analytics', () => {
  for (const options of [{ hostname: 'localhost' }, { navigator: { doNotTrack: '1' } }, { navigator: { globalPrivacyControl: true } }, { page: 'unknown' }]) {
    const h = harness(options); assert.equal(h.tags.length, 0); assert.equal(h.calls().length, 0);
  }
});
test('a failing analytics provider cannot break the link activation', () => {
  const h = harness({ window: { clarity: () => { throw new Error('provider unavailable'); } } });
  assert.doesNotThrow(() => h.activate());
});

test('no project means no collection, with no fallback to a different project', () => { const h = harness({ projectId: '' }); assert.equal(h.tags.length, 0); assert.equal(h.calls().length, 0); });

test('fortune clicks carry only the anonymous journey to the destination', () => {
 const journey='57e811fe-36f4-4383-a477-e993719fd430';
 const h=harness({page:'fortune',sessionStorage:{getItem:()=>journey}});h.activate();
 assert.equal(new URL(h.lastLink().href).searchParams.get('lp_journey'),journey);
 assert.ok(h.calls().some(c=>c[0]==='identify'&&c[1]===`lp-${journey}`));
 assert.equal(h.clicks().length,1);
});
