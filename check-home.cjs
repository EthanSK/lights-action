// Exercise the public listening room using the offline browser fixture from check.cjs. — GPT-6.3 Astra
const assert=require('node:assert/strict');
module.exports=async function checkHome(browser,root,generate,offlineAudio) {
  const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1360,height:930}});
  await page.addInitScript(offlineAudio);
  const errors=[], requests=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>requests.push(request.url()));
  const lampFrames=()=>page.locator('.fixture').evaluateAll(lamps=>lamps.map(l=>l.getAttribute('style')));
  const seek=seconds=>page.locator('#position').evaluate((el,time)=>{
    el.value=time;
    el.dispatchEvent(new Event('input'));
  },seconds);
  await page.goto(root,{waitUntil:'networkidle'});
  const brand=await page.locator('#brand').innerText();
  assert.ok(brand);
  const project=brand.toLowerCase().replaceAll(/,? /g,'-');
  const repo='https://github.com/EthanSK/'+project;
  const published='https://ethansk.github.io/'+project+'/';
  async function checkLinks(path,card){
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),published+path);
    assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),published+path);
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),published+card);
    const links=await page.locator('a[href^="https://github.com/EthanSK/"]').evaluateAll(list=>list.map(a=>a.href));
    assert.ok(links.length && links.every(url=>url===repo||url.startsWith(repo+'/')),links);
  }
  await checkLinks('','card.png');
  assert.ok((await page.title()).startsWith(brand));
  assert.match(await page.locator('#section').textContent(),/^Smart picked Wave/);
  assert.equal(await page.locator('#play').getAttribute('aria-label'),'Play preview');
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('.fixture').count(),5);
  assert.ok(await page.locator('.hero').isVisible());
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const checkLayout=async width=>{
    await page.setViewportSize({width,height:width>810?900:820});
    const violations=await page.evaluate(async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    const layout=await page.evaluate(()=>({
      overflow:document.documentElement.scrollWidth-innerWidth,
      missing:Array.from(document.querySelectorAll('a[href^="#"]')).filter(a=>!document.querySelector(a.hash)).map(a=>a.hash),
      badIds:[...document.querySelectorAll('[id]')].filter(n=>document.querySelectorAll('#'+n.id).length!==1).map(n=>n.id)
    }));
    console.log('Music preview',width,layout,JSON.stringify(violations));
    assert.deepEqual(layout,{overflow:0,missing:[],badIds:[]});
    assert.deepEqual(violations,[]);
  };
  for(const width of [1360,1024,820,768,390,320])await checkLayout(width);
  const picker=page.locator('#pattern');
  const intensity=page.locator('#intensity');
  assert.equal(await intensity.inputValue(),'50');
  if(process.env.STUDIO_REVIEW){
    for(const [width,height] of [[1440,980],[1024,768],[390,844],[320,740]]){
      await page.setViewportSize({width,height});
      await seek(.75);
      // Capturing mid-resize sometimes repeated the old top strip at the bottom.
      // Allow the new layout to paint first. Found and fixed by GPT-6.3 Astra.
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await page.screenshot({path:'.build.noindex/music-'+width+'.png'});
      if(width===390)await page.screenshot({path:'.build.noindex/music-phone.png',fullPage:true});
    }
    await page.setViewportSize({width:1360,height:930});
    await page.screenshot({path:'.build.noindex/home.png',fullPage:true});
  }
  const ids=await picker.locator('option').evaluateAll(options=>options.map(o=>o.value));
  const performances=new Set();
  for(const id of ids){
    await picker.selectOption(id);
    assert.ok((await page.locator('#caption').innerText()).length>12);
    await seek(5);
    const a=await lampFrames();
    await intensity.press('Home');
    const calm=await lampFrames();
    await intensity.press('End');
    assert.notDeepEqual(await lampFrames(),calm,id+' should respond to intensity');
    await intensity.press('Home');
    await intensity.press('ArrowRight');
    assert.equal(await intensity.inputValue(),'1');
    await intensity.dblclick();
    assert.deepEqual(await lampFrames(),a);
    assert.equal(await page.locator('#position').inputValue(),'5');
    if(id!=='shuffle')performances.add(JSON.stringify(a));
    await page.locator('#cuts').check();
    const cut=await lampFrames();
    await intensity.press('End');
    assert.notDeepEqual(await lampFrames(),cut,id+' cuts should respond to intensity');
    await intensity.dblclick();
    assert.deepEqual(await lampFrames(),cut);
    if(id==='pairs'&&process.env.STUDIO_REVIEW)await page.screenshot({path:'.build.noindex/music-cut.png'});
    await seek(5.375);
    assert.deepEqual(await lampFrames(),cut,'Cuts must hold to the next beat');
    await page.locator('#cuts').uncheck();
    assert.notDeepEqual(await lampFrames(),a,'Fade should move between beats');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  }
  assert.equal(performances.size,ids.length-1);
  await picker.selectOption('pairs');
  await page.locator('#cuts').check();
  await seek(5);
  const pairs=await lampFrames();
  await seek(5.5);
  assert.notDeepEqual(await lampFrames(),pairs,'Cut changes on the beat');
  await page.locator('#cuts').uncheck();
  await picker.selectOption('match');
  await seek(0);
  const staticFrame=await lampFrames();
  await page.waitForTimeout(260);
  assert.deepEqual(await lampFrames(),staticFrame);
  await page.locator('#play').press('Space');
  await page.waitForFunction(prev=>Array.from(document.querySelectorAll('.fixture')).some((el,i)=>el.getAttribute('style')!==prev[i]),staticFrame);
  await page.locator('#play').press('Space');
  await page.locator('#position').press('End');
  assert.equal(await page.locator('#time').innerText(),'0:32');
  await page.locator('#position').dblclick();
  assert.equal(await page.locator('#time').innerText(),'0:00');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('#sound').click();
  await page.waitForSelector('#sound[aria-pressed=true]',{timeout:4000});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('#play[aria-label="Play preview"]');
  await page.locator('#sound').click();
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
  // The shared site credits add their own dialog outside the music demo. — GPT-6.3 Astra
  const controls=page.locator('main').locator('button,select,input');
  assert.ok(await controls.count()>=6);
  for(const control of await controls.all()){
    await control.hover();
    assert.ok(await control.getAttribute('title'));
  }
  for(const item of await page.locator('summary').all())await item.press('Enter');
  assert.equal(await page.locator('details:not([open])').count(),0);
  await checkLayout(375);
  // Only the shared footer comes from outside the local preview. — GPT-6.3 Astra
  const footer=new URL('/agentic-system/footer.js',published).href;
  assert.equal(await page.locator('[data-ethan-footer] + script').getAttribute('src'),footer);
  assert.deepEqual(requests.filter(url=>new URL(url).origin!==new URL(root).origin && url!==footer),[]);
  if(generate){
    await page.setViewportSize({width:1200,height:630});
    await page.goto(root);
    await page.addStyleTag({content:`
      .intro .lead,.intro .setup-link,nav,.player,.warning,.info,.split,footer,.eyebrow{display:none}
      header{position:absolute;top:0;left:5.5%;padding-top:58px}
      .logo{font-size:36px}.logo img{width:56px;height:56px}
      .hero{height:630px;padding:0}.intro{padding-top:60px}
      h1{font-size:100px}.room{width:127%;left:50%}
      .studio{transform:translateX(8px)}`});
    await seek(.75);
    await page.screenshot({path:'docs/card.png'});
  }
  await page.goto(new URL('#sync',root).href);
  await page.waitForURL('**/studio.html#sync',{timeout:6000});
  assert.equal(await page.locator('.brand').innerText(),brand);
  await checkLinks('studio.html','voice-card.png');
  assert.ok((await page.title()).startsWith(brand));
  for(const fragment of ['#demo','#music']){
    await page.goto(new URL(fragment,root).href,{waitUntil:'commit'});
    await page.waitForURL('**/studio.html'+fragment,{timeout:6000});
    if(fragment==='#music')assert.equal(await page.locator('[data-mode=music]').getAttribute('aria-pressed'),'true');
  }
  await page.route('**/show.js*',route=>route.abort());
  await page.goto(root);
  assert.equal(await page.locator('#preview').isVisible(),false);
  assert.equal(await page.locator('#setup').isVisible(),true);
  const download=page.locator('#setup a[href="'+repo+'/releases/latest"]');
  assert.equal(await download.isVisible(),true);
  assert.match(await download.innerText(),/Download for Mac/);
  assert.deepEqual(errors,[]);
  await page.close();
};
