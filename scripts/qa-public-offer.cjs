// Browser smoke for the actual public CRA components, without production calls.
// Uses the cached standalone component toolchain, not a full CRA release build.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=path.join(root,'frontend','src');
const harness=process.env.GASI_QA_HARNESS;
if(!harness) throw new Error('Set GASI_QA_HARNESS to the installed component-test toolchain.');
const nm=path.join(harness,'node_modules'), req=n=>require(path.join(nm,n));
const skin=fs.readFileSync(path.join(harness,'utility.css'));
const entry=`
import React from 'react';import {createRoot} from 'react-dom/client';import {BrowserRouter,Routes,Route} from 'react-router-dom';
import Home from '@/pages/Home';import Servicios from '@/pages/Servicios';import Cardioproteccion from '@/pages/Cardioproteccion';import Contacto from '@/pages/Contacto';import Layout from '@/components/Layout';
function Site(){return <BrowserRouter><Layout><Routes><Route path="/" element={<Home/>}/><Route path="/servicios" element={<Servicios/>}/><Route path="/dea-cardioproteccion" element={<Cardioproteccion/>}/><Route path="/contacto" element={<Contacto/>}/></Routes></Layout></BrowserRouter>;}createRoot(document.getElementById('root')).render(<Site/>);`;
const missingUiOnly={
 '@radix-ui/react-label':"import React from 'react'; export const Root=React.forwardRef(({asChild,...p},ref)=>React.createElement('label',{...p,ref}));",
 '@radix-ui/react-checkbox':"import React from 'react'; export const Root=React.forwardRef(({checked,onCheckedChange,children,...p},ref)=>React.createElement('input',{...p,ref,type:'checkbox',checked,onChange:e=>onCheckedChange(e.target.checked)})); export const Indicator=()=>null;"
};
const safeLocalOnly={name:'local-presentation',setup(b){
 b.onResolve({filter:/^@radix-ui\/react-(label|checkbox)$/},a=>({path:a.path,namespace:'local-presentation'}));
 b.onLoad({filter:/.*/,namespace:'local-presentation'},a=>({contents:missingUiOnly[a.path],loader:'js',resolveDir:harness}));
}};
let server,browser;
(async()=>{
 const build=await req('esbuild').build({stdin:{contents:entry,loader:'jsx',resolveDir:src},bundle:true,write:false,outdir:root,alias:{'@':src},nodePaths:[nm],loader:{'.webp':'file','.js':'jsx'},assetNames:'[name]-[hash]',plugins:[safeLocalOnly],define:{'process.env.NODE_ENV':'"production"'},logLevel:'warning'});
 const blobs=Object.fromEntries(build.outputFiles.map(f=>['/'+path.basename(f.path),f.contents]));
 const js=Object.keys(blobs).find(k=>k.endsWith('.js')),css=Object.keys(blobs).find(k=>k.endsWith('.css'));
 const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>GASI QA</title><link rel="stylesheet" href="/utility.css"><link rel="stylesheet" href="'+css+'"></head><body><div id="root"></div><script src="'+js+'"></script></body></html>';
 server=http.createServer((inbound,res)=>{
  const url=new URL(inbound.url,'http://localhost'),p=url.pathname;
  if(p.startsWith('/.netlify/functions/')){res.writeHead(200,{'content-type':'application/json'});res.end('{"message":"sent"}');return;}
  if(p==='/utility.css'){res.setHeader('content-type','text/css');res.end(skin);return;}
  if(blobs[p]){res.setHeader('content-type',p.endsWith('.css')?'text/css':p.endsWith('.js')?'text/javascript':'image/webp');res.end(blobs[p]);return;}
  if(/^\/images\/[a-z0-9.-]+$/i.test(p)){const f=path.join(root,'frontend/public',p);if(fs.existsSync(f)){res.setHeader('content-type','image/jpeg');fs.createReadStream(f).pipe(res);return;}}
  res.setHeader('content-type','text/html; charset=utf-8');res.end(html);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let run={args:['--no-sandbox','--disable-dev-shm-usage']};run.executablePath=process.env.GASI_QA_CHROMIUM || '/usr/bin/chromium';
 browser=await req('playwright').chromium.launch(run);
 if(process.env.GASI_QA_SCREENSHOTS)fs.mkdirSync(process.env.GASI_QA_SCREENSHOTS,{recursive:true});
 for(const [mode,size] of Object.entries({desktop:{width:1280,height:720},movil:{width:390,height:740},movil320:{width:320,height:660}})){
  const p=await browser.newPage({viewport:size,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  await p.goto(origin);
  const launcher=p.getByRole('button',{name:'¿Te ayudo? Abrir asistente GASI',exact:true});
  const bubble=launcher.getByText('¿Te ayudo?',{exact:true});
  await bubble.waitFor();
  assert.equal(await launcher.count(),1);
  const before=await launcher.boundingBox();
  const css=await launcher.evaluate(n=>({position:getComputedStyle(n).position,movement:getComputedStyle(n).animationName}));
  assert.deepEqual(css,{position:'fixed',movement:'none'});
  const sprite=launcher.locator('.gasi-chat-launcher__mascot');
  assert.deepEqual(await sprite.evaluate(async n=>{const i=new Image();i.src=getComputedStyle(n).backgroundImage.slice(5,-2);await i.decode();return [i.width,i.height]}),[528,116]);
  await p.evaluate(()=>window.scrollTo(0,440));
  assert.deepEqual(await launcher.boundingBox(),before);
  assert.ok(before.x>=0&&before.y>=0&&before.x+before.width<=size.width+1);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),size.width);
  await p.evaluate(()=>window.scrollTo(0,0));
  if(process.env.GASI_QA_SCREENSHOTS)await p.screenshot({path:path.join(process.env.GASI_QA_SCREENSHOTS,mode+'-gasito.png')});
  if(mode==='desktop'){await launcher.focus();await p.keyboard.press('Enter');}else await bubble.tap();
  const dialog=p.getByRole('dialog',{name:'Asistente GASI'});await dialog.waitFor();
  assert.equal(await launcher.count(),0);
  await dialog.getByRole('button',{name:'DEA y mantenimiento',exact:true}).click();
  assert.equal(await dialog.getByRole('link',{name:'Ver información del servicio'}).getAttribute('href'),'/dea-cardioproteccion');
  if(process.env.GASI_QA_SCREENSHOTS)await p.screenshot({path:path.join(process.env.GASI_QA_SCREENSHOTS,mode+'-chat.png')});
  await p.keyboard.press('Escape');await launcher.waitFor();
  if(mode==='desktop'){await p.getByTestId('nav-services-dropdown').click();await p.getByTestId('nav-dea').click();}
  else{await p.getByTestId('mobile-menu-button').click();await p.getByTestId('mobile-nav-dea').click();}
  await p.getByRole('heading',{name:'DEA y cardioprotección para empresas'}).waitFor();
  for(const name of ['Suministro de desfibriladores','Mantenimiento del DEA','Formación práctica en RCP y DEA'])assert.equal(await p.getByRole('heading',{name,exact:true}).isVisible(),true);
  if(process.env.GASI_QA_SCREENSHOTS)await p.screenshot({path:path.join(process.env.GASI_QA_SCREENSHOTS,mode+'-dea.png')});
  await p.getByRole('link',{name:'Pedir propuesta de DEA',exact:true}).click();
  assert.equal(await p.getByTestId('contact-service-select').inputValue(),'DEA y mantenimiento');
  assert.deepEqual(errors,[]);
  console.log(mode,'render/menu/DEA/preselect and stable Gasito open-close passed');
  await p.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();await new Promise(r=>server?server.close(r):r())});
