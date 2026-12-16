// Play a performance rendered by the Mac app. The browser only interpolates its light cues.
// The two voices use separate lamps, like the pair over Ethan's desk. — GPT-6.3 Astra
const byId = id => document.getElementById(id);
const lamps = ['west','left','middle','right','east'].map(byId);
const level=byId('level'), play=byId('play'), motion=matchMedia('(prefers-reduced-motion: reduce)');
const picker=byId('pattern'), sound=byId('sound'), progress=document.querySelector('.progress span');
const parts={opening:0,build:show.build,drop:show.drop,reprise:show.reprise};
const cues={
  mic:{name:'Voice',value:78,caption:byId('caption').textContent},
  voice:{name:'Reply',value:70,caption:'When Codex answers, the lamp on the right takes over.'},
  music:{name:'Tempo',value:show.tempo}
};
const patterns = new Map(show.samples.map(sample=>{
  picker.add(new Option((sample.id==='match'?'✦ ':'')+sample.title, sample.id));
  return [sample.id,{...sample,frames:sample.data&&atob(sample.data)}];
}));
const fixed=show.samples.filter(s=>s.data&&s.id!=='match');
const embedded=new URLSearchParams(location.search).has('embed');
document.body.classList.toggle('embedded',embedded);
let mode='mic', playing=false, beat=0, speech=0, last=0, animation=0;
let audio, loop, source, origin, audible=false, selected, shuffled;
let currentFrame, currentStyle;
function choose(){
  if(picker.value==='shuffle'){
    const others=fixed.filter(p=>p.id!==shuffled);
    shuffled=others[Math.floor(Math.random()*others.length)].id;
  }
  selected=patterns.get(picker.value==='shuffle'?shuffled:picker.value);
  byId('reshuffle').hidden=picker.value!=='shuffle';
  byId('caption').textContent=picker.value==='shuffle'?patterns.get('shuffle').title+' picked '+selected.title+'. In the app, a new song gets a new pattern.':selected.detail;
  paint();
}
function paint(){
  if(mode!=='music'){
    const wave=x=>.5+.5*Math.cos(x*Math.PI*2);
    const phrase=playing?.18+.82*wave(speech/4.7)*(.6+.4*wave(speech*1.35)):1;
    lamps.forEach((lamp,i)=>{
      const active=i===(mode==='mic'?2:3);
      lamp.style.opacity=active?.12+.88*phrase*cues[mode].value/100:.13;
      lamp.style.filter='none';
    });
    return;
  }
  const cursor=beat*show.rate, index=Math.floor(cursor), blend=cursor-index;
  const {frames,sections}=selected;
  const read=(frame,i)=>frames.charCodeAt((frame*show.count*2+i)%frames.length);
  lamps.forEach((lamp,i)=>{
    const amount=read(index,i*2)*(1-blend)+read(index+1,i*2)*blend;
    const a=read(index,i*2+1), b=read(index+1,i*2+1);
    const hue=a+(((b-a+384)%256)-128)*blend;
    lamp.style.opacity=.10+.9*amount/255;
    lamp.style.filter='hue-rotate('+Math.round(hue*360/256-[195,0,0,195,300][i])+'deg)';
  });
  progress.style.width=(beat/show.beats*100)+'%';
  if (index===currentFrame && currentStyle===selected.id) return;
  currentFrame=index;currentStyle=selected.id;
  const part=Object.keys(parts).filter(key=>beat>=parts[key]).at(-1);
  for(const b of document.querySelectorAll('[data-part]')){
    if(b.dataset.part===part)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  }
  const style=sections.filter(([at])=>beat>=at).at(-1)[1];
  const title=(selected.id==='match'?selected.title+' · ':'')+patterns.get(style).title;
  const status=title+'   /   Beat '+(Math.floor(beat)+1)+' of '+show.beats;
  if(byId('now').textContent!==status)byId('now').textContent=status;
}
function tick(t){
  const seconds=last?Math.min((t-last)/1000,.15):0;
  if(mode==='music'){
    beat=source?((audio.currentTime-origin)*cues.music.value/60)%show.beats:
      (beat+seconds*cues.music.value/60)%show.beats;
  } else speech+=seconds*1.5;
  last=t;
  paint();
  animation=requestAnimationFrame(tick);
}
function syncSound(){
  if(source){source.stop();source.disconnect();source=null}
  if(audible&&playing&&mode==='music'){
    source=audio.createBufferSource();
    source.buffer=loop;
    source.loop=true;
    source.playbackRate.value=cues.music.value/show.tempo;
    source.connect(audio.destination);
    const start=audio.currentTime;
    origin=start-beat*60/cues.music.value;
    source.start(start,beat*60/show.tempo);
  }
  sound.textContent=audible?'Sound on':'Sound off';
  sound.setAttribute('aria-pressed',String(audible));
}
function run(next){
  playing=next;
  last=0;
  cancelAnimationFrame(animation);
  play.textContent=playing?'Pause':'Play';
  play.setAttribute('aria-label',play.textContent+' preview');
  syncSound();
  if(playing)animation=requestAnimationFrame(tick);
}
function display(){
  const n=cues[mode].value;
  byId('value').textContent=n+(mode==='music'?' BPM':'%');
  level.setAttribute('aria-valuetext',n+(mode==='music'?' beats per minute':' percent'));
  paint();
}
function select(next){
  mode=next;beat=0;last=0;
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  byId('music-controls').hidden=byId('now').hidden=mode!=='music';
  const cue=cues[mode];
  if(mode==='music')choose();
  else {audible=false;byId('caption').textContent=cue.caption}
  level.labels[0].textContent=cue.name;
  level.max=mode==='music'?170:100;
  level.min=mode==='music'?72:0;
  level.value=cue.value;
  syncSound();display();
}
for(const button of document.querySelectorAll('[data-mode]'))button.onclick=()=>select(button.dataset.mode);
for(const button of document.querySelectorAll('[data-part]'))button.onclick=()=>{
  beat=parts[button.dataset.part];last=0;syncSound();paint();
};
picker.onchange=choose;
byId('reshuffle').onclick=choose;
byId('try-build').onclick=()=>{
  picker.value='match';select('music');beat=show.build;paint();run(true);
};
sound.onclick=async()=>{
  if(sound.disabled)return;
  if(!audible){
    sound.disabled=true;
    try{
      audio??=new AudioContext();
      await audio.resume();
      if(mode!=='music'||document.hidden)return;
      loop??=createLoop(audio);
    }catch{
      byId('caption').textContent='Sound is unavailable here. You can still try all the lights.';
      return;
    }finally{sound.disabled=false}
  }
  audible=!audible;
  run(playing||audible);
};
play.onclick=()=>run(!playing);
level.oninput=()=>{cues[mode].value=Number(level.value);display();if(source)syncSound()};
motion.onchange=()=>{if(motion.matches)run(false)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)run(false)});
window.addEventListener('pagehide',()=>run(false));
select(embedded||location.hash==='#music'?'music':'mic');
run(!motion.matches);
