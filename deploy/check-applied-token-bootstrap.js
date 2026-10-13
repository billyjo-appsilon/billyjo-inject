const assert = require('assert');
const vm = require('vm');
const {
  APPLIED_TOKEN_BOOTSTRAP,
  ensureAppliedTokenBootstrap,
} = require('./applied-token-bootstrap');

const original = '<meta name="x"><script>window.dataLayer=[]</script>';
const protectedLogscript = ensureAppliedTokenBootstrap(original);
assert(protectedLogscript.startsWith(APPLIED_TOKEN_BOOTSTRAP));
assert.strictEqual(
  ensureAppliedTokenBootstrap(protectedLogscript).split('data-bj-applied-token-bootstrap').length - 1,
  1,
);

const source = APPLIED_TOKEN_BOOTSTRAP
  .replace(/^<script data-bj-applied-token-bootstrap>/, '')
  .replace(/<\/script>$/, '');
const state = { keep: true };
const historyCalls = [];
const context = {
  URLSearchParams,
  document: { title: 'BillyJo' },
  history: {
    state,
    replaceState(...args) { historyCalls.push(args); },
  },
  location: {
    hash: '#section=popular&bj_applied=private-token&tab=water',
    pathname: '/',
    search: '?utm_source=sms',
  },
  window: {},
};
vm.runInNewContext(source, context);

assert.strictEqual(historyCalls.length, 1);
assert.strictEqual(historyCalls[0][0], state);
assert.strictEqual(historyCalls[0][2], '/?utm_source=sms#section=popular&tab=water');
assert.strictEqual(context.window.__bjTakeAppliedToken(), 'private-token');
assert.strictEqual(context.window.__bjTakeAppliedToken, undefined);
assert.strictEqual(Object.keys(context.window).includes('__bjTakeAppliedToken'), false);

console.log('applied token bootstrap: PASS');
