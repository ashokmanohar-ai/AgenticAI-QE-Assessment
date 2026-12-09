'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const e = require('./engine.cjs');
const fs = require('node:fs');
const os = require('node:os');
const { spawn } = require('node:child_process');
const path = require('node:path');
const contract = require('./public/result-contract.js');

test('approved feature, trace and receipt define the catalog and map to the real generated spec', async () => {
  const approved = e.readApprovedCatalog();
  assert.equal(approved.scenarios.length, 7);
  assert.equal(approved.scenarios.length, approved.trace.scenarios.length);
  assert.equal(approved.approval.count, approved.scenarios.length);
  assert.equal(approved.relativeSpec, 'web/inventory/inventory-discovered.spec.ts');
  assert(fs.existsSync(approved.spec));
  assert(!fs.existsSync(path.join(e.ROOT, 'output/tests/web/inventory/inventory-discovered-tc001.spec.ts')));
  assert.deepEqual(e.selection('all'), approved.scenarios.map(x => x.id));
  assert.deepEqual(e.selection('custom', ['TC-007', 'TC-003', 'TC-007']), ['TC-003', 'TC-007']);
  assert.throws(() => e.selection('custom', ['TC-999']));
  assert.deepEqual(e.selection('authentication'), ['TC-005', 'TC-006']);
  assert.throws(() => e.selection('production'));
  const collected = await e.collectTests(approved);
  assert.equal(collected.length, approved.scenarios.length);
  assert.deepEqual(collected.map(x => x.id), approved.scenarios.map(x => x.id));
  assert.deepEqual(collected.map(x => x.title), approved.scenarios.map(x => x.title));
  assert(collected.every(x => x.file === approved.relativeSpec));
});

test('catalog API data matches generated scenario data and rejects any changed assertion value', () => {
  const data = JSON.stringify(e.defaults);
  assert.deepEqual(e.parseData('scenario.json', data), e.defaults);
  assert.deepEqual(e.parseData('scenario.csv', fs.readFileSync(path.join(__dirname, 'data/default.csv'), 'utf8')), e.defaults);
  assert.throws(() => e.parseData('changed.json', JSON.stringify({ scenarios: { 'TC-002': { quantity: 4 } } })), /cannot be changed/);
  assert.throws(() => e.parseData('extra.json', '{"unapprovedField":true}'), /Unsupported/);
  assert.throws(() => e.parseData('remote.json', '{"baseURL":"https://example.com"}'), /Unsupported/);
  assert.throws(() => e.parseData('bad.csv', 'key,value\nscenarios.TC-002.quantity,4'), /cannot be changed/);
  assert.throws(() => e.parseData('duplicate.csv', 'key,value\nproducts.laptop.id,"PRD-001"\nproducts.laptop.id,"PRD-001"'), /Duplicate/);
  assert.throws(() => e.parseData('too-large.json', ' '.repeat(32769)), /too large/);
  assert.throws(() => e.parseData('bad.exe', '{}'));
});

test('natural-language planner only selects current approved cases and derived suites', () => {
  const all = e.readApprovedCatalog().scenarios.map(x => x.id);
  assert.deepEqual(e.rulePlan('Run it', { suite: 'custom', ids: ['TC-003'] }).ids, ['TC-003']);
  assert.deepEqual(e.rulePlan('Run all approved scenarios').ids, all);
  assert.deepEqual(e.rulePlan('Run orders').ids, e.suites.orders.ids);
  assert.deepEqual(e.rulePlan('Run TC-007').ids, ['TC-007']);
  assert.deepEqual(e.rulePlan('Run case-insensitive').ids, ['TC-001']);
  for (const prompt of ['delete the database', 'Run tests in production', 'Run shell command', 'do not run tests', 'Run payroll', 'Run authentication and negative']) assert.throws(() => e.rulePlan(prompt), prompt);
});

test('human confirmation is mandatory before creating a run or starting any process', () => {
  assert.throws(() => e.run({ suite: 'all', data: e.defaults, approved: false }), /Confirm/);
  assert.equal(e.isActive(), false);
});

test('optional model response is constrained to dynamically approved IDs and suites', async () => {
  const old = process.env.UAT_OLLAMA_MODEL;
  const fetch = global.fetch;
  process.env.UAT_OLLAMA_MODEL = 'test-model';
  try {
    global.fetch = async (url, opts) => {
      assert.equal(url, 'http://127.0.0.1:11434/api/chat');
      const body = JSON.parse(opts.body);
      assert(!JSON.stringify(body).includes('demo-password'));
      return { ok: true, json: async () => ({ message: { content: '{"suite":"custom","ids":["TC-003"],"reason":"Current selection"}' } }) };
    };
    assert.deepEqual((await e.plan('Run a scenario', { suite: 'all' })).ids, ['TC-003']);
    global.fetch = async () => ({ ok: true, json: async () => ({ message: { content: '{"suite":"custom","ids":["TC-999"],"reason":"invalid"}' } }) });
    await assert.rejects(e.plan('Run tests', { suite: 'all' }));
  } finally {
    global.fetch = fetch;
    if (old === undefined) delete process.env.UAT_OLLAMA_MODEL;
    else process.env.UAT_OLLAMA_MODEL = old;
  }
});

test('Playwright statuses distinguish fixme-blocked cases from real skipped tests', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uat-result-contract-'));
  const report = path.join(dir, 'results.json');
  const tests = [
    ...['TC-001', 'TC-004', 'TC-005', 'TC-006', 'TC-007'].map(id => ({ id, status: 'expected', annotations: [] })),
    { id: 'TC-002', status: 'skipped', annotations: [{ type: 'fixme', description: 'preserved guard' }] },
    { id: 'TC-003', status: 'skipped', annotations: [{ type: 'fixme', description: 'preserved guard' }] },
  ];
  const specs = tests.map((item, index) => ({ title: `Approved ${item.id}`, file: 'web/inventory/inventory-discovered.spec.ts', tags: [item.id], tests: [{ status: item.status, annotations: item.annotations, results: [{ duration: index + 1 }] }] }));
  try {
    fs.writeFileSync(report, JSON.stringify({ suites: [{ specs }] }));
    const summary = e.summarize(report, tests.map(x => x.id));
    assert.equal(summary.passed, 5);
    assert.equal(summary.blocked, 2);
    assert.equal(summary.skipped, 0);
    assert.equal(summary.total, 7);
    assert.equal(e.statusFor(summary, 0, 7), 'Incomplete');
    assert.equal(e.statusFor({ ...summary, passed: 7, failed: 0, blocked: 0, skipped: 0, flaky: 0, total: 7, missing: [] }, 0, 7), 'Passed');
    fs.writeFileSync(report, JSON.stringify({ suites: [{ specs: [{ title: 'Blocked navigation', tags: ['TC-001'], tests: [{ status: 'unexpected', errors: [{ message: 'page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR' }], results: [] }] }] }] }));
    const blocked = e.summarize(report, ['TC-001']);
    assert.equal(blocked.failed, 0);
    assert.equal(blocked.blocked, 1);
    assert.equal(e.statusFor(blocked, 1, 1), 'Blocked');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('local HTTP console exposes current catalog, preserves session checks and requires human approval', async () => {
  const env = { ...process.env };
  delete env.UAT_OLLAMA_MODEL;
  const child = spawn(process.execPath, [path.join(__dirname, 'server.cjs')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let url;
  try {
    url = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Server start timed out')), 10000);
      child.stdout.on('data', chunk => { const match = chunk.toString().match(/UAT console: (http:\/\/[^\s]+)/); if (match) { clearTimeout(timer); resolve(match[1]); } });
      child.on('error', reject);
    });
    const token = new URL(url).pathname.split('/')[1];
    const post = (route, body, auth = true) => fetch(url + route, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(auth ? { 'X-UAT-Session': token } : {}) }, body: JSON.stringify(body) });
    assert.match(await (await fetch(url)).text(), /UAT Execution Console/);
    assert.equal((await fetch(url + 'app.js')).status, 200);
    assert.equal((await fetch(url + 'style.css')).status, 200);
    const catalogResponse = await fetch(url + 'api/catalog');
    assert.equal(catalogResponse.status, 200);
    const catalog = await catalogResponse.json();
    assert.equal(catalog.cases.length, 7);
    assert.equal(catalog.collected, catalog.cases.length);
    assert.equal(catalog.sourceSpec, 'web/inventory/inventory-discovered.spec.ts');
    assert.deepEqual(catalog.defaults, e.defaults);
    assert.equal((await post('api/data', { name: 'data.json', contents: JSON.stringify(e.defaults) }, false)).status, 403);
    assert.deepEqual(await (await post('api/data', { name: 'data.json', contents: JSON.stringify(e.defaults) })).json(), e.defaults);
    assert.deepEqual((await post('api/plan', { prompt: 'Run TC-003', current: { suite: 'all' } }).then(x => x.json())).ids, ['TC-003']);
    assert.equal((await post('api/run', { suite: 'all', data: catalog.defaults, approved: false })).status, 400);
    assert.equal((await fetch(url + 'api/history')).status, 200);
    assert.equal((await post('api/shutdown', {})).status, 200);
  } finally {
    if (child.exitCode === null) { child.kill(); await new Promise(resolve => child.once('exit', resolve)); }
  }
});

test('exported summary allows dynamic counts and requires blocked outcome accounting', () => {
  const run = { id: '2026-12-08T00-00-00-000Z-aaaaaaaa', started: '2026-12-08T00:00:00Z', suite: 'custom', ids: ['TC-001', 'TC-002', 'TC-003', 'TC-004', 'TC-005', 'TC-006', 'TC-007'], status: 'Incomplete', summary: { passed: 5, failed: 0, skipped: 0, flaky: 0, blocked: 2, total: 7, durationMs: 12 }, data: { private: 'not exported' } };
  const summary = contract.fromRun(run);
  assert.equal(summary.selected, 7);
  assert.equal(summary.summary.blocked, 2);
  assert(!JSON.stringify(summary).includes('private'));
  assert.throws(() => contract.normalize({ ...summary, summary: { ...summary.summary, total: 6 } }));
  assert.throws(() => contract.normalize({ ...summary, status: 'Passed' }));
  const legacy = contract.normalize({ ...summary, summary: { passed: 5, failed: 0, skipped: 0, flaky: 0, total: 5, durationMs: 12 } });
  assert.equal(legacy.summary.blocked, 0);
  const dynamic = contract.normalize({ ...summary, selected: 12, summary: { passed: 12, failed: 0, skipped: 0, flaky: 0, blocked: 0, total: 12, durationMs: 0 }, status: 'Passed' });
  assert.equal(dynamic.selected, 12);
});
