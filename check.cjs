// Automated layout, interaction and accessibility regression checks for the public preview. — GPT-6.3 Astra
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
// Exercise the actual synthesis and source scheduling without touching the audio output. — GPT-6.3 Astra
const offlineAudio=()=>{
  window.AudioContext=class extends OfflineAudioContext {
    constructor(){super(1,48000,48000)}
    async resume(){}
  };
};
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1360,height:930}});
await page.addInitScript(offlineAudio);
const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.error(e.message)});
const root=process.argv[2]||'http://127.0.0.1:49184/';
await require('./check-home.cjs')(browser,root,!process.argv[2],offlineAudio);
const base=new URL('studio.html',root).href;
await page.goto(base,{waitUntil:'networkidle'});
await page.waitForSelector('.art.ready #studio',{timeout:9000});
const snap=async(name)=>{if(process.env.STUDIO_REVIEW)await page.screenshot({path:'.build.noindex/'+name+'.png'})};
const seek=seconds=>page.locator('#level').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},seconds);
await seek(.88);await snap('me');
if(process.env.STUDIO_REVIEW){
 await page.setViewportSize({width:1152,height:550});
 await snap('compact');
 await page.setViewportSize({width:1360,height:930});
}
await seek(3.71);await snap('codex');
for(const [time,who,left] of [[.88,'You',true],[3.71,'Codex',false],[7.12,'You',true],[10.7,'Codex',false]]){
 await seek(time);
 assert.equal(await page.locator('#speaker').textContent(),who);
 assert.equal(await page.evaluate(()=>Number(document.querySelector('#middle').style.opacity)>Number(document.querySelector('#right').style.opacity)),left);
}
await seek(2.86);
await page.locator('#play').click();
await page.waitForFunction(()=>document.querySelector('#speaker').textContent==='Codex');
await page.locator('#play').click();
const paused=await page.locator('#level').inputValue();
await page.waitForTimeout(180);
assert.equal(await page.locator('#level').inputValue(),paused);
await seek(11.86);
await page.locator('#play').click();
await page.waitForFunction(()=>document.querySelector('#speaker').textContent==='You');
await page.locator('#play').click();
if(process.env.STUDIO_REVIEW){
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.locator('#play').click();
 const fps=await page.evaluate(()=>new Promise(resolve=>{
   let first=0,count=0;
   const sample=t=>{first ||= t;if(t-first>=3800)resolve(Math.round(count*1000/(t-first)));else{count++;requestAnimationFrame(sample)}};
   requestAnimationFrame(sample);
 }));
 console.log('Desktop preview frames per second',fps);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForSelector('#play[aria-label="Play preview"]');
}
await seek(.16);
assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('[id]'),e=>e.id).filter((id,i,all)=>all.indexOf(id)!==i)),[]);
await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
const violations=await page.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
console.log('accessibility',JSON.stringify(violations));
for(const width of [1360,1024,820,768,446,391,390,360,320]){
 await page.setViewportSize({width,height:width>800?920:880});
 const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
  title:document.querySelector('h1').getBoundingClientRect().right,
  controls:document.querySelector('.controls').getBoundingClientRect().top}));
 if(width<=390&&process.env.STUDIO_REVIEW){
   await page.evaluate(()=>window.scrollTo(0,0));
   await snap('studio-'+width);
 }
 const brandLayout=await page.locator('.brand').evaluate(el=>({
   height:el.offsetHeight,
   space:document.querySelector('nav').getBoundingClientRect().left-el.getBoundingClientRect().right
 }));
 assert.ok(brandLayout.height<=40&&brandLayout.space>=6,'Brand at '+width+'px: '+JSON.stringify(brandLayout));
 if(width===390){await page.locator('#demo').scrollIntoViewIfNeeded();await snap('phone')}
 console.log(width,result);assert.ok(result.overflow<=0);
 const audit=await page.evaluate(async()=> (await axe.run()).violations.map(v=>v.id));
 assert.deepEqual(audit,[]);
 assert.ok(await page.locator('h1').innerText().then(t=>t.replace(/\s+/g,' ')==='Meet your lights. Let the room match your mind’s theatre.'));
 assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('a[href^="#"]')).filter(a=>!document.querySelector(a.hash)).map(a=>a.hash)),[]);
}
assert.equal(await page.locator('#play').textContent(),'Play');
for(const [mode,reset] of [['mic','78'],['voice','70'],['music','120'],['conversation','0']]){
  await page.locator('[data-mode='+mode+']').click();
  const slider=page.locator('#level');
  await slider.press('End');
  assert.notEqual(await slider.inputValue(),reset);
  await slider.dblclick();
  assert.equal(await slider.inputValue(),reset);
  if(mode==='music')await page.locator('#pattern').selectOption('shuffle');
  for(const control of await page.locator('button:visible,select:visible,input:visible').all()){
    await control.hover();
    assert.ok(await control.getAttribute('title'));
  }
  if(mode==='music')await page.locator('#pattern').selectOption('match');
}
await page.getByRole('button',{name:'Play preview'}).focus();await page.keyboard.press('Space');
assert.equal(await page.locator('#play').textContent(),'Pause');
const a=await page.locator('#middle').getAttribute('style');
await page.waitForFunction(v=>document.querySelector('#middle').getAttribute('style')!==v,a);
await page.keyboard.press('Space');
assert.equal(await page.locator('[data-mode=conversation]').getAttribute('aria-pressed'),'true');
await page.locator('#level').press('End');
assert.equal(await page.locator('#speaker').textContent(),'Codex');
await page.locator('#level').press('Home');
assert.equal(await page.locator('#speaker').textContent(),'You');
await page.locator('[data-mode=mic]').click();
assert.equal(await page.locator('[data-mode=mic]').getAttribute('aria-pressed'),'true');
await page.locator('#level').press('Home');
assert.equal(await page.locator('#value').textContent(),'0%');
assert.match(await page.locator('#middle').getAttribute('style'),/0.12/);
await page.locator('[data-mode=conversation]').click();
await seek(.88);
assert.ok(await page.locator('#middle').evaluate(el=>+el.style.opacity>.5));
await page.locator('[data-mode=voice]').click();
assert.ok(await page.locator('#right').evaluate(el=>+el.style.opacity>.5));
await page.locator('[data-mode=music]').click();
const picker=page.locator('#pattern');
assert.equal(await picker.inputValue(),'match');
assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
assert.equal(await page.locator('.pool').count(),5);
const sample=()=>page.locator('.pool').evaluateAll(ls=>ls.map(l=>l.getAttribute('style')));
const ids=await picker.locator('option').evaluateAll(os=>os.map(o=>o.value));
assert.deepEqual(ids,await page.evaluate(()=>show.samples.map(s=>s.id)));
assert.equal(ids.length,22);
const frames=new Set();
for(const id of ids){
 await picker.selectOption(id);
 assert.equal(await picker.inputValue(),id);
 assert.ok((await page.locator('#caption').innerText()).length>12);
 const a=await sample();
 if(id==='shuffle'){
   await page.locator('#reshuffle').click();
   assert.notDeepEqual(await sample(),a);
 }else frames.add(JSON.stringify(a));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
}
// Smart opens with Wave and diverges as this loop develops.
assert.equal(frames.size,ids.length-2);
assert.equal(await page.evaluate(()=>new Set(show.samples.filter(s=>s.data).map(s=>s.data[show.intensities.indexOf(50)])).size),ids.length-1);
assert.equal(await page.locator('#intensity').inputValue(),'50');
const medium=await sample();
await page.locator('#intensity').press('End');
assert.notDeepEqual(await sample(),medium);
await page.locator('#intensity').dblclick();
assert.deepEqual(await sample(),medium);
await picker.selectOption('match');
for(const [part,beat] of [['build',17],['drop',25],['reprise',49],['opening',1]]){
 await page.locator('[data-part='+part+']').click();
 assert.ok((await page.locator('#now').innerText()).includes('Beat '+beat+' of 64'));
}
assert.deepEqual(await page.evaluate(async()=> (await axe.run()).violations.map(v=>v.id)),[]);
await page.locator('#level').press('ArrowRight');
assert.equal(await page.locator('#value').textContent(),'121 BPM');
await page.getByRole('button',{name:'Play preview'}).click();
const first=await sample();
await page.waitForFunction(prev=>Array.from(document.querySelectorAll('.pool')).some((l,i)=>l.getAttribute('style')!==prev[i]),first,{timeout:3000});
await page.getByRole('button',{name:'Pause preview'}).click();
const held=await sample();
await page.waitForTimeout(340);
assert.deepEqual(await sample(),held);
await page.locator('#sound').click(); // Test in muted headless Chromium only.
await page.waitForSelector('#sound[aria-pressed=true]',{timeout:3500});
assert.equal(await page.locator('#play').textContent(),'Pause');
await page.locator('[data-mode=mic]').click();
assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
await page.locator('#try-build').click();
assert.match(await page.locator('#now').textContent(),/Smart/);
await page.locator('#play').click();
assert.equal(await page.locator('.tour').getAttribute('href'),'./');
assert.match(await page.locator('#setup').textContent(),/rekordbox/);
await page.locator('nav a[href="#sync"]').click();
for(const details of await page.locator('details').all()){
 const summary=details.locator('summary');
 if(await details.evaluate(el=>el.open))await summary.press('Enter');
 await summary.press('Enter');
}
assert.equal(await page.locator('details[open]').count(),4);
await page.route('**/studio.js*',route=>route.abort());
await page.goto(base,{waitUntil:'networkidle'});
assert.ok(await page.locator('.art svg').isVisible());
assert.ok(await page.locator('#studio').isHidden());
await seek(3.71);
assert.equal(await page.locator('#speaker').textContent(),'Codex');
assert.ok(await page.locator('#right').evaluate(el=>+el.style.opacity>.5));
await page.unroute('**/studio.js*');
await page.goto(new URL('?embed=1',root).href);
await page.waitForSelector('.art.ready #studio');
assert.equal(await page.locator('header').isVisible(),false);
assert.equal(await page.locator('#pattern').inputValue(),'match');
for(const width of [265,320,390,600,768,980]){
 await page.setViewportSize({width,height:700});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert.ok(overflow<=0,'Embedded overflow at '+width+': '+overflow);
}
await page.locator('[data-part=drop]').click();
await snap('embed');
await page.locator('[data-mode=conversation]').click();
await seek(10.7);
assert.equal(await page.locator('#speaker').textContent(),'Codex');
assert.deepEqual(errors,[]);
if(!process.argv[2]){
 await page.setViewportSize({width:1200,height:630});await page.goto(base);
 await page.addStyleTag({content:'header{padding:35px 0}.stage{padding:0;grid-template-columns:44% 56%}body:not(.embedded) header{padding:35px 0}body:not(.embedded) .intro{padding:0}.intro h1{font-size:68px}.intro{padding:0}.lead{display:none}.kicker{display:none}header nav{display:none}.controls,.note,.paper,.lower,footer,nav,.cta{display:none}h1{font-size:68px}.art{margin-right:-55px}.art svg{width:100%;max-height:none!important}'});
 await page.waitForSelector('.art.ready #studio');
 await seek(.88);
 await page.screenshot({path:'docs/voice-card.png'});
}
assert.deepEqual(violations,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
