import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import { PILOT_HOST } from '../netlify/aula/pilot-target.mjs';

const root='https://'+PILOT_HOST;
const id='a18c38a6-8e00-441a-a482-78632305fe5b';
Object.assign(process.env,{
 GASI_AULA_SYNTHETIC_PILOT_ENABLED:'true',GASI_AULA_PILOT_SITE_ID:id,
 GASI_AULA_PILOT_DB_URL:'postgresql://mock:mock@db.test.invalid/gasi_aula_pilot?sslmode=verify-full',
 GASI_AULA_PILOT_DB_HOST:'db.test.invalid'
});
const context={site:{name:'gasi-aula-piloto',id}}; // intentionally no Netlify user
const enrolled='alumno-a@gasi.test.invalid', outsider='alumno-b@gasi.test.invalid';
const fixtures=[enrolled,outsider].map((email,i)=>({ id:String(i+1), name:'Synthetic '+i, email, role:'student', active:true,must_change_password:false,password_hash:'fixture-only-password' }));
const sessions=new Map();
const queries=[];
globalThis.__aulaMockQuery=(sql,v)=>{
 queries.push(sql);
 if(sql.includes('SELECT * FROM aula_users WHERE email='))return fixtures.filter(u=>u.email===v[0]);
 if(sql.includes('SELECT failures')||sql.startsWith('DELETE')||sql.startsWith('INSERT INTO aula_audit'))return [];
 if(sql.startsWith('INSERT INTO aula_sessions')){sessions.set(v[1],v[0]);return [];}
 if(sql.includes('FROM aula_sessions s JOIN aula_users'))return fixtures.filter(u=>u.id===sessions.get(v[0]));
 if(sql.startsWith('SELECT * FROM aula_courses'))return [{id:'aca',title:'Curso ficticio',status:'active'}];
 if(sql.startsWith('SELECT * FROM aula_enrollments'))return v[1]==='1'?[{id:'e1',status:'active',deadline:'2999-07-15T00:00:00Z'}]:[];
 if(sql.includes('FROM aula_units WHERE course_id')||sql.includes('SELECT p.*'))return [];
 if(sql.includes('SELECT count(*)::int AS amount'))return [{amount:0}];
 throw new Error('Unexpected query: '+sql);
};
const mockPG='export default {Pool:class {async connect(){return {query:async (sql,v=[])=>({rows:globalThis.__aulaMockQuery(sql,v)}),release(){}}}}}';
const mockBcrypt='export default {compare:async (input,hash)=>input===hash}';
const hooks=registerHooks({resolve(specifier,context,next){
  const mock=specifier==='pg'?mockPG:specifier==='bcryptjs'?mockBcrypt:null;
  return mock?{url:'data:text/javascript,'+encodeURIComponent(mock),shortCircuit:true}:next(specifier,context);
}});
const {default:handler}=await import('../netlify/functions/aula.mts');
hooks.deregister();
function call(path,{cookie,email,context:ctx=context,origin=root}={}){
 const b=email===undefined?undefined:JSON.stringify({email,password:'fixture-only-password'});
 const headers={...(cookie?{cookie}:{}),...(b?{origin,'content-type':'application/json'}:{})};
 return handler(new Request(root+'/api/aula'+path,{method:b?'POST':'GET',headers,body:b}),ctx);
}
test('wrong site denies request even with an injected viewer',async()=>{
 const r=await call('/courses/aca',{context:{site:{id,name:'gasi-aula-qa'},user:{id:'irrelevant'}}});
 assert.equal(r.status,404);assert.equal(queries.length,0);
});
test('anonymous App request is denied without a DB lookup',async()=>{
 assert.equal((await call('/courses/aca')).status,401); assert.equal(queries.length,0);
});
test('account without Netlify identity authenticates, receives host-only cookie and can open only the enrolled course',async()=>{
 for (const [email,status] of [[enrolled,200],[outsider,403]]){
  const r=await call('/auth/login',{email}); assert.equal(r.status,200); const c=r.headers.get('set-cookie');
  assert.match(c,/HttpOnly; Secure; SameSite=Strict/); assert.doesNotMatch(c,/Domain=/i);
  const cookie=c.split(';')[0];
  const hash=createHash('sha256').update(cookie.split('=')[1]).digest('hex');assert(sessions.has(hash));
  const course=await call('/courses/aca',{cookie}); assert.equal(course.status,status);
  if(status===200)assert.equal((await course.json()).course.title,'Curso ficticio');
  else assert.deepEqual(await course.json(),{detail:'not_enrolled'});
  assert.equal((await call('/admin/users',{cookie})).status,403);
  assert.equal((await call('/internal-clinical/cases',{cookie})).status,404);
 }
});
test('non-synthetic identity is rejected',async()=>assert.equal((await call('/auth/login',{email:'outside@example.com'})).status,422));
test('cross-origin login is rejected',async()=>assert.equal((await call('/auth/login',{email:enrolled,origin:'https://example.com'})).status,403));
