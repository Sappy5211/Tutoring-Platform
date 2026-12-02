const { chromium } = require('playwright');
const B='http://127.0.0.1:5173', OUT='design/polish/qa/ux1/';
(async()=>{const br=await chromium.launch();
for(const w of [360,1280]){const c=await br.newContext({viewport:{width:w,height:w<500?800:900},reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto(B+'/app/home',{waitUntil:'networkidle'});await p.waitForTimeout(1200);
await p.screenshot({path:`${OUT}header-idle-${w}.png`,clip:{x:0,y:0,width:w,height:80}});
await p.getByRole('button',{name:'Focus timer'}).click();await p.waitForTimeout(200);
await p.screenshot({path:`${OUT}popover-idle-${w}.png`,clip:{x:0,y:0,width:w,height:w<500?520:520}});
await p.getByRole('radio',{name:'25 min'}).click();
await p.getByRole('button',{name:'Start focus'}).click();await p.waitForTimeout(1500);
await p.screenshot({path:`${OUT}popover-running-${w}.png`,clip:{x:0,y:0,width:w,height:520}});
await p.keyboard.press('Escape');await p.waitForTimeout(300);
await p.screenshot({path:`${OUT}header-running-${w}.png`,clip:{x:0,y:0,width:w,height:80}});
await p.goto(B+'/app/learn',{waitUntil:'networkidle'});await p.waitForTimeout(500);
console.log(w,'after nav pill:',await p.locator('.ft-time').innerText(),'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth));
await p.reload({waitUntil:'networkidle'});console.log(w,'after reload pill:',await p.locator('.ft-time').innerText());
// finish: fast-forward by editing storage
await p.evaluate(()=>{const k='vidya:focus-timer:v2';const s=JSON.parse(localStorage.getItem(k));s.startedAt=Date.now()-s.targetMs-5000;localStorage.setItem(k,JSON.stringify(s));});
await p.reload({waitUntil:'networkidle'});await p.waitForTimeout(500);
await p.getByRole('button',{name:/Focus timer/}).click();await p.waitForTimeout(200);
await p.screenshot({path:`${OUT}popover-done-${w}.png`,clip:{x:0,y:0,width:w,height:520}});
await p.getByRole('button',{name:'Finish'}).click();
await p.goto(B+'/app/home',{waitUntil:'networkidle'});await p.waitForTimeout(3000);
console.log(w,'logged week text:',await p.locator('.hd-note').filter({hasText:'min studied'}).innerText());
await p.screenshot({path:`${OUT}home-after-${w}.png`,fullPage:true});
console.log(w,'errors',errs,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth));
await c.close();}
await br.close();})();
