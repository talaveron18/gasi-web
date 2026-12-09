import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { bindSql } from '../clinical-sandbox-lib/parameterized-sql.mjs';
import { getSandboxResponse, isClinicalSandboxSite, sandboxRoute } from '../clinical-sandbox-lib/perimeter.mjs';

const id = '11111111-1111-4111-8111-111111111111';
const site = { expectedId: id, actualId: id, siteName: 'gasi-clinical-qa', enabled: 'true' };
const databaseHost = 'qa.invalid';
const databaseUrl = 'postgresql://demo:fixture@qa.invalid/gasi_clinical_sandbox?sslmode=require';

test('only the named sandbox with an explicit flag and matching site ID can build', () => {
  assert.equal(isClinicalSandboxSite(site), true);
  for (const changed of [{ siteName: 'gasi-clinical' }, { enabled: 'false' }, { actualId: 'wrong' }, { expectedId: '' }]) {
    assert.equal(isClinicalSandboxSite({ ...site, ...changed }), false);
    assert.equal(getSandboxResponse({ site: { ...site, ...changed }, userId: 'tester', databaseUrl, databaseHost }), 404);
  }
});

test('protected hosting identity is required before handing off to application login', () => {
  assert.equal(getSandboxResponse({ site, databaseUrl, databaseHost }), 401);
  assert.equal(getSandboxResponse({ site, userId: '    ', databaseUrl, databaseHost }), 401);
});

test('no alternate database or downgrade is allowed in the sandbox', () => {
  for (const db of [undefined, '', 'not-a-url', databaseUrl.replace('gasi_clinical_sandbox','production'), databaseUrl.replace('require','disable'), databaseUrl.replace('qa.invalid','other.invalid')]) {
    assert.equal(getSandboxResponse({ site, userId: 'tester', databaseUrl: db, databaseHost }), 503);
  }
  assert.equal(getSandboxResponse({ site, userId: 'tester', databaseUrl, databaseHost }), null);
});

test('standalone QA package exposes only the intended staged endpoint', () => {
  const root = readFileSync(new URL('../../netlify.toml', import.meta.url), 'utf8');
  const qa = readFileSync(new URL('../../clinical-sandbox/netlify.toml', import.meta.url), 'utf8');
  const files = readdirSync(new URL('../clinical-sandbox-functions', import.meta.url));
  const wrapper = readFileSync(new URL('../clinical-sandbox-functions/staged-clinical.mts', import.meta.url), 'utf8');
  assert.equal(root, qa);
  assert.match(qa, /directory = "netlify\/clinical-sandbox-functions"/);
  assert.deepEqual(files, ['staged-clinical.mts']);
  assert.match(wrapper, /context as Context & \{ user\?/);
  assert.match(wrapper, /sandboxRoute\(req\.url\)/);
  assert.doesNotMatch(wrapper, /getDatabase\(/);
});

test('the explicit Netlify rewrites preserve search parameters but do not forward routing hints', () => {
  const endpoint = 'https://qa.invalid/.netlify/functions/staged-clinical';
  const route = sandboxRoute(endpoint + '?qa_api=clinical&qa_path=episodes/M-1&limit=5&original_path=other');
  assert.equal(route?.pathname, '/api/internal-clinical/episodes/M-1');
  assert.equal(route?.search, '?limit=5');
  assert.equal(sandboxRoute(endpoint + '?qa_api=inbox&center=QA')?.pathname, '/api/internal-personal-inbox');
  assert.equal(sandboxRoute(endpoint + '?qa_api=clinical&qa_api=inbox&qa_path=login'), null);
  assert.equal(sandboxRoute(endpoint + '?qa_api=clinical&qa_path=foo/../login'), null);
});

test('staging does not install or auto-provision Netlify Database', () => {
 const lockfiles = ['../../package-lock.json','../package-lock.json'].map(path=>readFileSync(new URL(path,import.meta.url),'utf8'));
 for (const lock of lockfiles) assert.doesNotMatch(lock,/@netlify\/database/);
 assert.equal(existsSync(new URL('../database/migrations/',import.meta.url)),false);
 assert.ok(existsSync(new URL('../clinical-sandbox-migrations/',import.meta.url)));
});
test('QA template query values are sent separately in order', () => {
 const result=bindSql(['SELECT id FROM workers WHERE id=', ' AND active=', ''],['QA-USER', true]);
 assert.deepEqual(result,{text:'SELECT id FROM workers WHERE id=$1 AND active=$2',values:['QA-USER',true]});
});

test('Netlify can pass the original public URL to the function', () => {
  const login = sandboxRoute('https://qa.invalid/api/internal-clinical/login?qa_api=inbox&original_path=workers');
  assert.equal(login?.pathname, '/api/internal-clinical/login');
  assert.equal(login?.search, '');
  const inbox = sandboxRoute('https://qa.invalid/api/internal-personal-inbox?center=QA&qa_path=login');
  assert.equal(inbox?.pathname, '/api/internal-personal-inbox');
  assert.equal(inbox?.search, '?center=QA');
  assert.equal(sandboxRoute('https://qa.invalid/api/internal-clinical/%2Flogin'), null);
  assert.equal(sandboxRoute('https://qa.invalid/api/unrelated'), null);
});
