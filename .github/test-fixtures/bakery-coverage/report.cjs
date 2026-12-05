const assert = require('node:assert/strict');
const fs = require('node:fs');
process.chdir(require("node:path").resolve(__dirname,"../../.."));

const {createServer} = require('node:http');
const {chromium} = require('playwright');
const {createInstrumenter} = require('istanbul-lib-instrument');
const {createCoverageMap} = require('istanbul-lib-coverage');
const ts = require('typescript');

const instrumenter = createInstrumenter({parserPlugins:['typescript'], compact:false});
const original = fs.readFileSync('game.ts','utf8');
const bundle = ts.transpileModule(instrumenter.instrumentSync(original,'game.ts'), {
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}
}).outputText;
const map = createCoverageMap({'game.ts':instrumenter.lastFileCoverage()});
const assets = {
  '/': ['text/html', fs.readFileSync('index.html')],
  '/game.js': ['text/javascript',bundle],
  '/styles.css': ['text/css',fs.readFileSync('styles.css')],
};
const server = createServer((req,res)=>{
  const asset = assets[req.url];
  if (!asset){ res.writeHead(404).end(); return; }
  res.writeHead(200,{'content-type':asset[0]}).end(asset[1]);
});
const time = new Date('2026-01-01T12:00:00Z');
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url = 'http://127.0.0.1:'+server.address().port+'/';
  const browser = await chromium.launch();
  async function scenario(test,{saved, blocked, random=0}={}){
    const page=await browser.newPage();
    page.setDefaultTimeout(8000);

    try{
      await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
      const errors=[]; page.on('pageerror',error=>errors.push(error.message));
      await page.clock.install({time});
      await page.addInitScript(({saved,blocked,random})=>{
        Math.random=()=>random;
        if(blocked) Object.defineProperty(window,'AudioContext',{value:undefined});
        if(saved!==undefined) localStorage.setItem('cookie-clicker-clone-bakery-v1',saved);
      },{saved,blocked,random});
      await page.goto(url);
      await test(page);
      assert.deepEqual(errors,[]);
      map.merge(await page.evaluate(()=>globalThis.__coverage__));
    }finally{await page.close();}
  }
  try{
    await scenario(async page=>{
      assert.equal(await page.locator('[data-building-id=cursor]').isEnabled(),false);
      await page.locator('#cookie-button').evaluate(el=>{for(let i=0;i<101;i++)el.click();});
      await page.locator('[data-building-id=cursor]').click();
      await page.locator('[data-upgrade-id=double-click]').click();
      assert.match(await page.locator('#click-power').textContent(),/2/);
      await page.locator('#sound-button').click();
      assert.equal(await page.locator('#sound-button').getAttribute('aria-pressed'),'true');
      await page.locator('#sound-button').click();
      page.once('dialog',d=>d.dismiss()); await page.locator('#reset-button').click();
      assert.notEqual(await page.locator('#cookie-total').textContent(),'0');
      page.once('dialog',d=>d.accept()); await page.locator('#reset-button').click();
      assert.equal(await page.locator('#cookie-total').textContent(),'0');
    });
    await scenario(async page=>{
      assert.match(await page.locator('#toast-region').textContent(),/8 hr/);
      for(const id of ['cursor-gloves','grandma-aprons','oven-thermostat','bakery-ledger']){
        await page.locator('[data-upgrade-id='+id+']').click();
      }
      assert.equal(await page.locator('#upgrades-bought').textContent(),'4');
      await page.clock.runFor(2500);
      assert.equal(await page.locator('#save-state').textContent(),'Saved');
    },{saved:JSON.stringify({cookies:1e16,lifetimeCookies:1e16,buildings:{cursor:20,grandma:4,oven:3},cookieProduction:25,lastSavedAt:+time-36000000})});
    await scenario(async page=>{
      assert.equal(await page.locator('#cookie-total').textContent(),'0');
    },{saved:'{broken'});
    for(const minutes of [2,61]){
      await scenario(async page=>{
        assert.match(await page.locator('#toast-region').textContent(),minutes===2?/2 min/:/1 hr 1 min/);
        await page.locator('#sound-button').click();
        assert.equal(await page.locator('#sound-button').getAttribute('aria-pressed'),'true');
      },{blocked:true,saved:JSON.stringify({cookies:1,buildings:{cursor:1},cookieProduction:.1,lastSavedAt:+time-minutes*60000})});
    }
    console.log(JSON.stringify(map.getCoverageSummary().toJSON(),null,2));
  }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
