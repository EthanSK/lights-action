// Automated layout, interaction and accessibility regression checks for the public preview. — GPT-6.3 Astra
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1360,height:930}});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
const base=process.argv[2]||'http://127.0.0.1:49184/';
await page.goto(base,{waitUntil:'networkidle'});
await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
const violations=await page.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
console.log('accessibility',JSON.stringify(violations));
for(const width of [1360,1024,820,768,390,320]){
 await page.setViewportSize({width,height:width>800?920:880});
 const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
  title:document.querySelector('h1').getBoundingClientRect().right,
  controls:document.querySelector('.controls').getBoundingClientRect().top}));
 console.log(width,result);assert.ok(result.overflow<=0);
 const audit=await page.evaluate(async()=> (await axe.run()).violations.map(v=>v.id));
 assert.deepEqual(audit,[]);
 assert.ok(await page.locator('h1').innerText().then(t=>t.replace(/\s+/g,' ')==='Meet your lights. Let the room match your mind’s theatre.'));
 assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('a[href^="#"]')).filter(a=>!document.querySelector(a.hash)).map(a=>a.hash)),[]);
}
assert.equal(await page.locator('#play').textContent(),'Play');
await page.getByRole('button',{name:'Play preview'}).focus();await page.keyboard.press('Space');
assert.equal(await page.locator('#play').textContent(),'Pause');
const a=await page.locator('#middle').getAttribute('style');
await page.waitForFunction(v=>document.querySelector('#middle').getAttribute('style')!==v,a);
await page.keyboard.press('Space');
assert.equal(await page.locator('[data-mode=mic]').getAttribute('aria-pressed'),'true');
await page.locator('#level').press('Home');
assert.equal(await page.locator('#value').textContent(),'0%');
assert.match(await page.locator('#middle').getAttribute('style'),/0.12/);
await page.locator('#level').press('End');
await page.locator('[data-mode=music]').click();
assert.equal(await page.locator('#middle').evaluate(el=>el.style.opacity),'1');
assert.notEqual(await page.locator('#left').evaluate(el=>el.style.opacity),await page.locator('#right').evaluate(el=>el.style.opacity));
for(const pattern of ['beat','pairs','drift','wave']){
 const choice=page.locator('[data-pattern='+pattern+']');
 await choice.hover();await choice.click();
 assert.equal(await choice.getAttribute('aria-pressed'),'true');
 assert.ok((await page.locator('#caption').innerText()).includes(await choice.getAttribute('title')));
 const [a,b]=await Promise.all(['#left','#right'].map(sel=>page.locator(sel).evaluate(el=>el.style.opacity)));
 assert.equal(a===b,pattern==='beat');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
}
assert.deepEqual(await page.evaluate(async()=> (await axe.run()).violations.map(v=>v.id)),[]);
await page.locator('#level').focus();await page.keyboard.press('ArrowRight');
assert.equal(await page.locator('#value').textContent(),'117 BPM');
for(const mode of ['mic','voice','music']){
 const button=page.locator('[data-mode='+mode+']');await button.click();assert.equal(await button.getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#level').isDisabled(),false);
 assert.equal(await page.locator('#middle ellipse').first().getAttribute('fill'),'url(#'+({mic:'peach',voice:'blue',music:'peach'})[mode]+')');
}
await page.getByRole('button',{name:'Play preview'}).click();
const sample=()=>page.locator('.pool').evaluateAll(ls=>ls.map(l=>l.style.opacity));
const first=await sample();
await page.waitForFunction(prev=>Array.from(document.querySelectorAll('.pool')).every((l,i)=>l.style.opacity!==prev[i]),first,{timeout:3000});
await page.getByRole('button',{name:'Pause preview'}).click();
const held=await page.locator('.pool').evaluateAll(ls=>ls.map(l=>l.getAttribute('style')));
await page.waitForTimeout(340);
assert.deepEqual(await page.locator('.pool').evaluateAll(ls=>ls.map(l=>l.getAttribute('style'))),held);
assert.match(await page.locator('#setup').textContent(),/rekordbox/);
await page.locator('nav a[href="#sync"]').click();
for(const s of await page.locator('summary').all()){await s.focus();await page.keyboard.press('Enter')}
assert.equal(await page.locator('details[open]').count(),3);
assert.deepEqual(errors,[]);
if(!process.argv[2]){
 await page.setViewportSize({width:1200,height:630});await page.goto(base);
 await page.addStyleTag({content:'header{padding:35px 0}.stage{padding:0;grid-template-columns:44% 56%}.intro{padding:0}.lead{display:none}.kicker{margin-bottom:27px}.controls,.note,.paper,.lower,footer,nav,.cta{display:none}h1{font-size:68px}.art{margin-right:-55px}.art svg{width:100%}'});
 await page.screenshot({path:'docs/card.png'});
}
assert.deepEqual(violations,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
