const { chromium } = require('playwright');
const B='http://127.0.0.1:5173', OUT='design/polish/qa/ux1/'; const tag=process.argv[2]||'before';
(async()=>{const br=await chromium.launch();
for(const w of [360,1280]){const c=await br.newContext({viewport:{width:w,height:w<500?800:900},reducedMotion:'reduce'});const p=await c.newPage();
await p.goto(B+'/app/home',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
await p.screenshot({path:`${OUT}home-${tag}-${w}.png`,fullPage:true});await c.close();}
await br.close();})();
