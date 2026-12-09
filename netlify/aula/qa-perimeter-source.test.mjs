import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../functions/aula.mts',import.meta.url),'utf8');
const guard=readFileSync(new URL('../../scripts/assert-private-aula-target.cjs',import.meta.url),'utf8');
test('build and runtime are pinned to the same QA site',()=>{
 const id=app.match(/QA_SITE_ID="([^"]+)"/)?.[1];
 assert.match(id,/^[a-f0-9-]{36}$/);
 assert.ok(guard.includes(id));
 assert.match(guard,/SITE_NAME!==['"]gasi-aula-qa['"]/);
 assert.match(app,/context\.site\?\.id!==QA_SITE_ID\|\|context\.site\?\.name!==QA_SITE_NAME/);
 assert.match(app,/viewer\?\.id!==["']string["']/);
});
test('perimeter does not allow production DBs, no-TLS connections, or mail',()=>{
 assert.match(app,/url\.hostname!==expectedHost\|\|url\.pathname!=="\/gasi_aula_sandbox"/);
 assert.match(app,/"require","verify-ca","verify-full"/);
 assert.match(app,/qa_outbound_mail_disabled/);
 assert.doesNotMatch(app,/api\.resend\.com/);
});
