import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
const content=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('DEA has a dedicated public route and entry points on home, services and both menus',()=>{
 for(const file of ['App.js','pages/Home.jsx','pages/Servicios.jsx','components/Navbar.jsx'])
  assert.match(content('frontend/src/'+file),/\/dea-cardioproteccion/);
 assert.match(content('frontend/src/components/Navbar.jsx'),/nav-dea[\s\S]*mobile-nav-dea/);
 const page=content('frontend/src/pages/Cardioproteccion.jsx');
 for(const label of ['Suministro de desfibriladores','Mantenimiento del DEA','Formación práctica en RCP y DEA']) assert.ok(page.includes(label));
 assert.match(page,/\/contacto\?servicio=dea/);
 assert.match(page,/\/formacion-sanitaria/);
});
test('DEA leads have the same valid category in the form, assistant and sender',()=>{
 const {SERVICES}=req('../functions/public-lead-utils.js');
 assert.equal(SERVICES.has('DEA y mantenimiento'),true);
 const contact=content('frontend/src/pages/Contacto.jsx');
 assert.match(contact,/params.get\('servicio'\) === 'dea' \? 'DEA y mantenimiento'/);
 assert.match(contact,/!\['sent', 'accepted'\]\.includes\(result.message\)/);
 assert.match(content('frontend/src/components/Chatbot.jsx'),/id: 'dea', title: 'DEA y mantenimiento'/);
});
test('fixed approved Gasito replaces the old opener without movement of the clickable wrapper',()=>{
 const chat=content('frontend/src/components/Chatbot.jsx'), css=content('frontend/src/components/ChatbotMascot.css');
 assert.equal((chat.match(/data-testid="chatbot-open-button"/g)||[]).length,1);
 assert.match(chat,/gasi-chat-launcher__bubble">¿Te ayudo\?<\/span>/);
 assert.match(css,/\.gasi-chat-launcher\s*\{[^}]*position: fixed/);
 assert.doesNotMatch(css.match(/\.gasi-chat-launcher\s*\{[^}]*\}/)[0],/animation/);
 assert.match(css,/prefers-reduced-motion: no-preference/);
 assert.match(css,/url\('\.\.\/assets\/gasito-mascota.webp'\)/);
});
