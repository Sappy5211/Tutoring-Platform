const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900},colorScheme:'light'})).newPage();
 await p.goto('http://127.0.0.1:5173/app/settings'); await p.waitForSelector('h1');
 const th=()=>p.evaluate(()=>document.documentElement.dataset.theme);
 console.log('initial',await th());
 await p.getByLabel('Dark',{exact:true}).check(); await p.waitForTimeout(200); console.log('dark ->',await th());
 await p.getByLabel('Light',{exact:true}).check(); await p.waitForTimeout(200); console.log('light ->',await th());
 await p.getByLabel('System',{exact:true}).check(); await p.waitForTimeout(200); console.log('system(light os) ->',await th());
 await p.emulateMedia({colorScheme:'dark'}); await p.waitForTimeout(300); console.log('system(dark os) ->',await th());
 await p.getByLabel('Class',{exact:true}).selectOption('8'); console.log('toast',await p.getByRole('status').innerText());
 const sw=p.getByRole('switch'); console.log('switch',await sw.getAttribute('aria-checked')); await sw.click(); console.log('after',await sw.getAttribute('aria-checked'));
 console.log('hindi disabled',await p.getByLabel('Hindi').isDisabled());
 await b.close();})();
