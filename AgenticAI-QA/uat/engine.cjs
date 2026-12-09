'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createHash, randomUUID } = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const RUNS = path.join(ROOT, 'uat-runs');
const FEATURE = path.join(ROOT, 'scenarios/web/inventory/featurefiles/inventory-discovered.feature');
const TRACE = path.join(ROOT, 'output/discovery/trace.json');
const APPROVAL = path.join(ROOT, 'output/discovery/approval.json');
const DATA_FILE = path.join(ROOT, 'output/test-data/web/inventory/inventory-discovered.json');
const OUTPUT = path.join(ROOT, 'output');
const PLAYWRIGHT = path.join(OUTPUT, 'node_modules/playwright/cli.js');
const MAX_DATA_BYTES = 32768;
let active = null;
const history = new Map();

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function readFeatureName() {
  const text = fs.readFileSync(FEATURE, 'utf8');
  const match = text.match(/^Feature:\s*(.+)$/m);
  if (!match) throw Error('Approved feature is missing its Feature title');
  return match[1].trim();
}

function readApprovedCatalog() {
  const text = fs.readFileSync(FEATURE, 'utf8');
  const trace = readJson(TRACE);
  const approval = readJson(APPROVAL);
  const scenarios = [];
  let pendingId = null;
  for (const line of text.split(/\r?\n/)) {
    const tag = line.match(/^\s*@(TC-\d{3})\s*$/);
    if (tag) {
      if (pendingId) throw Error(`Scenario tag ${pendingId} has no Scenario title`);
      pendingId = tag[1];
      continue;
    }
    const scenario = line.match(/^\s*Scenario:\s*(.+?)\s*$/);
    if (scenario) {
      if (!pendingId) throw Error(`Scenario has no approved TC tag: ${scenario[1]}`);
      scenarios.push({ id: pendingId, title: scenario[1].trim() });
      pendingId = null;
    }
  }
  if (pendingId) throw Error(`Scenario tag ${pendingId} has no Scenario title`);
  if (!scenarios.length || new Set(scenarios.map(x => x.id)).size !== scenarios.length) {
    throw Error('Approved feature has no scenarios or contains duplicate IDs');
  }
  if (!Array.isArray(trace.scenarios) || trace.scenarios.length !== scenarios.length || approval.count !== scenarios.length || approval.scope !== trace.scope) {
    throw Error('Feature, trace and approval receipt do not have a consistent scenario scope');
  }
  const traceTitles = new Set(trace.scenarios.map(x => x.title));
  if (traceTitles.size !== trace.scenarios.length || scenarios.some(x => !traceTitles.has(x.title))) {
    throw Error('Approved feature scenarios do not match trace titles');
  }
  const stem = path.basename(FEATURE, '.feature');
  const folder = path.basename(path.dirname(path.dirname(FEATURE)));
  const relativeSpec = path.posix.join('web', folder, `${stem}.spec.ts`);
  const spec = path.resolve(OUTPUT, 'tests', ...relativeSpec.split('/'));
  if (!fs.existsSync(spec)) throw Error(`Generated spec is missing: ${relativeSpec}`);
  return { scenarios, feature: FEATURE, trace, approval, spec, relativeSpec };
}

function suiteCatalog(approved) {
  const allIds = approved.scenarios.map(x => x.id);
  const suites = { all: { label: 'All approved scenarios', ids: allIds } };
  const groups = [
    ['authentication', 'Authentication', /\b(auth\w*|sign[ -]in|sign[ -]out|session|login|logout)\b/i],
    ['catalogue', 'Catalogue / search', /\b(catalog|product|search)\b/i],
    ['orders', 'Order management', /\border\b/i],
    ['negative', 'Validation / rejection', /\b(reject|invalid|without|require|negative|zero|fractional|not)\b/i],
  ];
  for (const [key, label, pattern] of groups) {
    const ids = approved.scenarios.filter(x => pattern.test(x.title)).map(x => x.id);
    if (ids.length) suites[key] = { label, ids };
  }
  suites.custom = { label: 'Custom selection', ids: [] };
  return suites;
}

function casesNow() {
  return readApprovedCatalog().scenarios.map(x => x.id);
}

function selection(suite, ids, approved = readApprovedCatalog()) {
  const suites = suiteCatalog(approved);
  const idsAllowed = new Set(approved.scenarios.map(x => x.id));
  if (suite === 'custom') {
    if (!Array.isArray(ids) || !ids.length || ids.some(x => !idsAllowed.has(x))) throw Error('Select at least one currently approved test');
    return [...new Set(ids)].sort((a, b) => approved.scenarios.findIndex(x => x.id === a) - approved.scenarios.findIndex(x => x.id === b));
  }
  if (!Object.hasOwn(suites, suite) || suite === 'custom') throw Error('Unknown approved test suite');
  return [...suites[suite].ids];
}

function sameValue(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

function approvalFingerprint(approved) {
  return JSON.stringify({ scenarios: approved.scenarios, scope: approved.trace.scope, approval: approved.approval });
}

function fileFingerprint(file) {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function readDataSource() {
  const contents = fs.readFileSync(DATA_FILE);
  return { data: JSON.parse(contents.toString('utf8')), fingerprint: createHash('sha256').update(contents).digest('hex') };
}

function assertApprovedData(value, canonical = readJson(DATA_FILE), prefix = '') {
  if (!value || Array.isArray(value) || typeof value !== 'object') throw Error('Data must be a JSON object');
  for (const [key, item] of Object.entries(value)) {
    if (!Object.hasOwn(canonical, key)) throw Error(`Unsupported data field: ${prefix}${key}`);
    const expected = canonical[key];
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      assertApprovedData(item, expected, `${prefix}${key}.`);
    } else if (!sameValue(item, expected)) {
      throw Error(`Approved scenario value cannot be changed: ${prefix}${key}`);
    }
  }
  return structuredClone(canonical);
}

function flatten(value, prefix = '', out = {}) {
  for (const [key, item] of Object.entries(value)) {
    const name = prefix ? `${prefix}.${key}` : key;
    if (item && typeof item === 'object' && !Array.isArray(item)) flatten(item, name, out);
    else out[name] = item;
  }
  return out;
}

function parseData(name, contents) {
  if (typeof contents !== 'string' || Buffer.byteLength(contents) > MAX_DATA_BYTES) throw Error('Data file too large (32 KB limit)');
  if (typeof name !== 'string') throw Error('Select a .json or .csv file');
  contents = contents.replace(/^\uFEFF/, '');
  if (name.toLowerCase().endsWith('.json')) return assertApprovedData(JSON.parse(contents), readJson(DATA_FILE));
  if (name.toLowerCase().endsWith('.csv')) {
    const rows = contents.trim().split(/\r?\n/);
    if (rows.shift()?.trim() !== 'key,value') throw Error('CSV header must be key,value; keys use dotted JSON paths');
    const supplied = Object.create(null);
    for (const row of rows) {
      if (!row.trim()) continue;
      const split = row.indexOf(',');
      if (split < 1) throw Error('Invalid CSV row');
      const key = row.slice(0, split).trim();
      const raw = row.slice(split + 1).trim();
      if (Object.hasOwn(supplied, key)) throw Error(`Duplicate CSV key: ${key}`);
      let value;
      try { value = JSON.parse(raw); } catch { value = raw; }
      supplied[key] = value;
    }
    const source = readJson(DATA_FILE);
    const canonical = flatten(source);
    for (const [key, value] of Object.entries(supplied)) {
      if (!Object.hasOwn(canonical, key)) throw Error(`Unsupported data field: ${key}`);
      if (!sameValue(value, canonical[key])) throw Error(`Approved scenario value cannot be changed: ${key}`);
    }
    return structuredClone(source);
  }
  throw Error('Select a .json or .csv file (Excel: Save As CSV).');
}

function rulePlan(prompt, current) {
  const approved = readApprovedCatalog();
  const suites = suiteCatalog(approved);
  const p = prompt.toLowerCase().trim();
  if (!/\b(run|execute|test|start)\b/.test(p) || /\b(delete|shell|command|production|prod|deploy|ignore|bypass|disable|password|secret|external|do not|don't|not run)\b/.test(p)) {
    throw Error('Use a run request for the local approved scenarios only.');
  }
  const mentioned = [...p.matchAll(/\btc[- ]?(\d{3})\b/g)].map(m => `TC-${m[1]}`);
  if (mentioned.length) return { suite: 'custom', ids: selection('custom', mentioned, approved), reason: 'Explicit currently approved scenario IDs', mode: 'Rule-based intent' };
  if (/\b(all|approved|regression|full)\b/.test(p)) return { suite: 'all', ids: selection('all', undefined, approved), reason: 'All approved scenarios', mode: 'Rule-based intent' };
  const hits = Object.entries(suites).filter(([key]) => key !== 'all' && key !== 'custom' && new RegExp(`\\b${key}\\b`).test(p));
  if (hits.length === 1) return { suite: hits[0][0], ids: selection(hits[0][0], undefined, approved), reason: `Matched approved ${hits[0][1].label} scenarios`, mode: 'Rule-based intent' };
  if (hits.length > 1) throw Error('Choose one suite, or specify approved scenario IDs.');
  if (/^(run|execute|start)(\s+(it|tests?|selected tests?|selected suite|the tests?))?[.!]?$/.test(p)) {
    const suite = current?.suite || 'all';
    return { suite, ids: selection(suite, current?.ids, approved), reason: 'Current selection', mode: 'Rule-based intent' };
  }
  const words = p.replace(/\b(run|execute|test|tests|start|the|all|approved|scenario|scenarios)\b/g, ' ').match(/[a-z]{3,}/g) || [];
  const hitsByTitle = approved.scenarios.filter(x => words.some(word => x.title.toLowerCase().includes(word)));
  if (hitsByTitle.length) return { suite: 'custom', ids: hitsByTitle.map(x => x.id), reason: 'Matched approved scenario titles', mode: 'Rule-based intent' };
  throw Error('Unrecognised request. Try Run all approved scenarios or Run TC-001.');
}

async function plan(prompt, current) {
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 500) throw Error('Enter a run request up to 500 characters');
  const model = process.env.UAT_OLLAMA_MODEL;
  if (!model) return rulePlan(prompt, current);
  if (!/\b(run|execute|test|start)\b/i.test(prompt) || /\b(delete|shell|command|production|prod|deploy|ignore|bypass|disable|password|secret|external|do not|don't|not run)\b/i.test(prompt)) throw Error('Only approved local test run requests are permitted');
  const approved = readApprovedCatalog();
  const suites = suiteCatalog(approved);
  const response = await fetch('http://127.0.0.1:11434/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(60000),
    body: JSON.stringify({ model, stream: false, format: { type: 'object', properties: { suite: { type: 'string', enum: [...Object.keys(suites), 'unsupported'] }, ids: { type: 'array', items: { type: 'string', enum: approved.scenarios.map(x => x.id) } }, reason: { type: 'string' } }, required: ['suite', 'ids', 'reason'], additionalProperties: false }, messages: [{ role: 'system', content: 'Select only currently approved suite IDs from the supplied catalog. For run it, use the current selection. Return unsupported for ambiguity. Never execute commands. Output JSON only.' }, { role: 'user', content: JSON.stringify({ request: prompt, suites, scenarios: approved.scenarios, current }) }] }),
  });
  if (!response.ok) throw Error(`Local AI provider returned HTTP ${response.status}`);
  const obj = JSON.parse((await response.json()).message.content);
  const ids = selection(obj.suite, obj.ids, approved);
  return { suite: obj.suite, ids, reason: String(obj.reason).slice(0, 300), mode: `Local LLM: ${model}` };
}

function browser() {
  if (process.env.UAT_BROWSER_EXECUTABLE) return process.env.UAT_BROWSER_EXECUTABLE;
  if (process.platform === 'win32') {
    for (const p of [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean)) {
      for (const parts of [['Microsoft', 'Edge', 'Application', 'msedge.exe'], ['Google', 'Chrome', 'Application', 'chrome.exe']]) {
        const executable = path.join(p, ...parts);
        if (fs.existsSync(executable)) return executable;
      }
    }
  }
  return '';
}

function walkTests(suites, out = []) {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) out.push({ spec, test });
    }
    walkTests(suite.suites, out);
  }
  return out;
}

function runProcess(args, cwd, env, onOutput = () => {}) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    child.stdout.on('data', chunk => onOutput(chunk.toString()));
    child.stderr.on('data', chunk => onOutput(chunk.toString()));
    child.on('error', error => { onOutput(`${error}\n`); resolve(1); });
    child.on('close', code => resolve(code ?? 1));
  });
}

async function checkApproval(onOutput = () => {}) {
  const code = await runProcess([path.join(ROOT, 'scripts/knowledge-graph.js'), 'check-approval'], ROOT, process.env, onOutput);
  if (code !== 0) throw Error('Approval gate failed; no tests executed.');
}

function executionEnv(dir, headed) {
  const env = { ...process.env, BASE_URL: 'http://127.0.0.1:3000', APP_BASE_URL: 'http://127.0.0.1:3000', DB_PATH: path.join(ROOT, 'applications/react-inventory-lab/data/inventory.db'), TEST_USERNAME: 'demo', TEST_PASSWORD: 'demo-password', UAT_RUN_DIR: dir, UAT_HEADED: headed ? '1' : '0', UAT_BROWSER_EXECUTABLE: browser() };
  for (const key of ['DEMO_RESET_KEY', 'PLAYWRIGHT_JSON_OUTPUT_FILE', 'PLAYWRIGHT_JUNIT_OUTPUT_FILE', 'PLAYWRIGHT_HTML_OUTPUT_DIR', 'PLAYWRIGHT_HTML_REPORT']) delete env[key];
  return env;
}

async function collectTests(approved, onOutput = () => {}) {
  if (!fs.existsSync(PLAYWRIGHT)) throw Error('Playwright dependencies missing; run Setup-UAT.cmd');
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agenticai-uat-collect-'));
  try {
    const env = executionEnv(tempDir, false);
    const code = await runProcess([PLAYWRIGHT, 'test', '--list', '--project=chrome'], OUTPUT, env, onOutput);
    if (code !== 0) throw Error('Playwright test collection failed.');
    const report = path.join(tempDir, 'results.json');
    if (!fs.existsSync(report)) throw Error('Playwright collection produced no JSON report.');
    const entries = walkTests(readJson(report).suites);
    const byId = new Map();
    const approvedById = new Map(approved.scenarios.map(x => [x.id, x]));
    for (const { spec, test } of entries) {
      const tags = (spec.tags || test.tags || []).map(x => String(x).replace(/^@/, ''));
      const ids = tags.filter(x => /^TC-\d{3}$/.test(x));
      if (ids.length > 1) throw Error(`Collected test has multiple scenario IDs: ${spec.title}`);
      if (!ids.length) continue;
      const id = ids[0];
      const expected = approvedById.get(id);
      if (!expected) throw Error(`Collected unapproved scenario ${id}`);
      if (byId.has(id)) throw Error(`Duplicate collected scenario ${id}`);
      if (spec.title !== expected.title) throw Error(`Collected title mismatch for ${id}`);
      if (path.resolve(OUTPUT, 'tests', ...String(spec.file).split(/[\\/]/)) !== approved.spec) throw Error(`Collected scenario ${id} from an unexpected spec file`);
      byId.set(id, { id, title: spec.title, file: spec.file, tags });
    }
    if (byId.size !== approved.scenarios.length || approved.scenarios.some(x => !byId.has(x.id))) throw Error('Playwright collection does not contain every currently approved scenario exactly once');
    return [...byId.values()];
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

async function getCatalog() {
  const approved = readApprovedCatalog();
  await checkApproval();
  const collected = await collectTests(approved);
  const suites = suiteCatalog(approved);
  const data = readJson(DATA_FILE);
  return { cases: approved.scenarios.map(x => x.id), titles: approved.scenarios.map(x => x.title), scenarios: approved.scenarios, suites, defaults: structuredClone(data), suiteData: Object.fromEntries(Object.keys(suites).map(x => [x, structuredClone(data)])), planName: readFeatureName(), ai: process.env.UAT_OLLAMA_MODEL ? `Local LLM: ${process.env.UAT_OLLAMA_MODEL}` : 'Rule-based intent (no LLM)', sourceSpec: approved.relativeSpec, collected: collected.length, active: !!active };
}

function summarize(file, selected) {
  if (!fs.existsSync(file)) return null;
  try {
    const entries = walkTests(readJson(file).suites);
    const summary = { passed: 0, failed: 0, skipped: 0, flaky: 0, blocked: 0, total: 0, durationMs: 0 };
    const found = new Map();
    for (const { spec, test } of entries) {
      const tags = (spec.tags || test.tags || []).map(x => String(x).replace(/^@/, ''));
      const id = tags.find(x => /^TC-\d{3}$/.test(x));
      if (!id || !selected.includes(id)) continue;
      if (found.has(id)) continue;
      found.set(id, test);
      const status = test.status;
      const errorText = JSON.stringify({ errors: test.errors, results: test.results });
      if (status === 'expected' || status === 'passed') summary.passed++;
      else if (status === 'unexpected' || status === 'failed') {
        if (/ERR_BLOCKED_BY_ADMINISTRATOR|net::ERR_BLOCKED_BY_CLIENT/i.test(errorText)) summary.blocked++;
        else summary.failed++;
      }
      else if (status === 'flaky') summary.flaky++;
      else if (status === 'skipped') {
        if ((test.annotations || []).some(x => x.type === 'fixme')) summary.blocked++;
        else summary.skipped++;
      } else summary.blocked++;
      for (const result of test.results || []) summary.durationMs += Number(result.duration) || 0;
    }
    summary.total = summary.passed + summary.failed + summary.skipped + summary.flaky + summary.blocked;
    summary.missing = selected.filter(id => !found.has(id));
    return summary;
  } catch { return null; }
}

function statusFor(summary, exitCode, selectedCount) {
  if (!summary) return 'Blocked';
  if (summary.failed) return 'Failed';
  if (summary.total === 0) return 'Blocked';
  if (summary.passed === 0 && summary.blocked === summary.total && !summary.skipped && !summary.flaky) return 'Blocked';
  if (summary.total !== selectedCount || summary.missing.length || summary.skipped || summary.flaky || summary.blocked || exitCode !== 0) return 'Incomplete';
  return 'Passed';
}

function run({ suite, ids, data, approved: humanApproved, headed = false, mode = 'Manual' }) {
  if (humanApproved !== true) throw Error('Confirm the local database reset and execution first');
  if (active) throw Error('Another execution is already running');
  const approvedCatalog = readApprovedCatalog();
  const approvalAtSelection = approvalFingerprint(approvedCatalog);
  const selected = selection(suite, ids, approvedCatalog);
  const dataSource = readDataSource();
  const validData = assertApprovedData(data, dataSource.data);
  const dataAtSelection = dataSource.fingerprint;
  const selectedTitles = new Map(approvedCatalog.scenarios.map(x => [x.id, x.title]));
  const id = `${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}`;
  const dir = path.join(RUNS, id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'data.json'), JSON.stringify(validData, null, 2));
  const result = { id, suite, ids: selected, titles: selected.map(x => selectedTitles.get(x)), data: validData, mode, headed, started: new Date().toISOString(), status: 'Running', log: '', summary: null };
  active = result;
  history.set(id, result);
  const logFile = path.join(dir, 'execution.log');
  const append = text => { fs.appendFileSync(logFile, text); result.log = (result.log + text).slice(-100000); };
  const save = () => fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ ...result, log: undefined }, null, 2));
  save();

  (async () => {
    try {
      append('Checking current graph approval…\n');
      await checkApproval(append);
      const current = readApprovedCatalog();
      const selectedNow = selection(suite, ids, current);
      if (!sameValue(selected, selectedNow) || approvalFingerprint(current) !== approvalAtSelection) throw Error('Approved scenario selection or receipt changed before execution.');
      if (fileFingerprint(DATA_FILE) !== dataAtSelection) throw Error('Generated scenario data changed before execution.');
      append('Collecting the approved generated tests with Playwright…\n');
      const collected = await collectTests(current, append);
      const selectedEntries = collected.filter(x => selected.includes(x.id));
      if (selectedEntries.length !== selected.length) throw Error('Selected approved tests were not all collected.');
      if (fileFingerprint(DATA_FILE) !== dataAtSelection) throw Error('Generated scenario data changed during collection.');
      const files = [...new Set(selectedEntries.map(x => x.file))];
      const grep = `@(?:${selected.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`;
      if (!fs.existsSync(path.join(ROOT, 'applications/react-inventory-lab/dist/index.html'))) throw Error('Application build missing; run Setup-UAT.cmd');
      append(`Running ${selected.join(', ')} from ${files.join(', ')} on the synthetic local inventory lab.\n`);
      const code = await runProcess([PLAYWRIGHT, 'test', ...files, '--grep', grep, '--project=chrome'], OUTPUT, executionEnv(dir, headed), append);
      result.summary = summarize(path.join(dir, 'results.json'), selected);
      result.exitCode = code;
      result.status = statusFor(result.summary, code, selected.length);
      if (result.status !== 'Passed') append(`\nExecution ${result.status.toLowerCase()}: inspect actual results, logs and report.\n`);
    } catch (error) {
      append(`\n${error.message}\n`);
      result.status = 'Blocked';
      result.exitCode = 1;
    } finally {
      result.finished = new Date().toISOString();
      result.report = fs.existsSync(path.join(dir, 'html/index.html'));
      save();
      active = null;
    }
  })();
  return result;
}

function list() {
  if (!fs.existsSync(RUNS)) return [];
  return fs.readdirSync(RUNS, { withFileTypes: true }).filter(x => x.isDirectory()).map(x => {
    try {
      const run = history.get(x.name) || readJson(path.join(RUNS, x.name, 'run.json'));
      if (run.status === 'Running' && !history.has(x.name)) run.status = 'Interrupted';
      return { ...run, log: undefined };
    } catch { return null; }
  }).filter(Boolean).sort((a, b) => b.started.localeCompare(a.started));
}

function get(id) {
  if (!/^[0-9TZ.-]+-[a-f0-9]{8}$/.test(id)) throw Error('Invalid run ID');
  const current = history.get(id);
  if (current) return current;
  const dir = path.join(RUNS, id);
  const old = readJson(path.join(dir, 'run.json'));
  if (old.status === 'Running') old.status = 'Interrupted';
  old.log = fs.readFileSync(path.join(dir, 'execution.log'), 'utf8').slice(-100000);
  return old;
}

const api = { ROOT, RUNS, FEATURE, TRACE, APPROVAL, DATA_FILE, PLAYWRIGHT, readApprovedCatalog, suiteCatalog, selection, validateData: assertApprovedData, parseData, rulePlan, plan, collectTests, getCatalog, summarize, statusFor, run, list, get, isActive: () => !!active, browser };
Object.defineProperties(api, {
  defaults: { enumerable: true, get: () => readJson(DATA_FILE) },
  planName: { enumerable: true, get: readFeatureName },
  cases: { enumerable: true, get: casesNow },
  titles: { enumerable: true, get: () => readApprovedCatalog().scenarios.map(x => x.title) },
  suites: { enumerable: true, get: () => suiteCatalog(readApprovedCatalog()) },
  suiteData: { enumerable: true, get: () => Object.fromEntries(Object.keys(suiteCatalog(readApprovedCatalog())).map(x => [x, readJson(DATA_FILE)])) },
});
module.exports = api;
