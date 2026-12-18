// One clock for the subtitles, face, screen and Hue cues, including the SVG fallback. — GPT-6.3 Astra
const byId = id => document.getElementById(id);
const lamps = ['west','left','middle','right','east'].map(byId);
const level=byId('level'), play=byId('play'), motion=matchMedia('(prefers-reduced-motion: reduce)');
const picker=byId('pattern'), sound=byId('sound'), progress=document.querySelector('.progress span');
const parts={opening:0,build:show.build,drop:show.drop,reprise:show.reprise};
const strength=musicIntensity(paint);
const cues={
  conversation:{name:'Position',value:0,caption:byId('caption').textContent,help:'Jump to any part of the conversation. Double-click to go back to the start.'},
  mic:{name:'Voice',value:78,caption:'Move the slider to see how a whisper turns into a shout.',help:'Change how loudly you speak. Double-click to reset.'},
  voice:{name:'Reply',value:70,caption:'Change the reply level to see the blue lamp follow Codex.',help:'Change how loudly Codex replies. Double-click to reset.'},
  music:{name:'Tempo',value:show.tempo,help:'Change the tempo of the demo track. Double-click to reset.'}
};
const defaults=Object.fromEntries(Object.entries(cues).map(([name,cue])=>[name,cue.value]));
const patterns = new Map(show.samples.map(sample=>{
  picker.add(new Option((sample.id==='match'?'✦ ':'')+sample.title, sample.id));
  return [sample.id,{...sample,frames:sample.data?.map(s=>atob(s))}];
}));
const fixed=show.samples.filter(s=>s.data&&s.id!=='match');
const embedded=new URLSearchParams(location.search).has('embed');
document.body.classList.toggle('embedded',embedded);
let mode='conversation', playing=false, beat=0, speech=0, last=0, animation=0;
const art=document.querySelector('.art'), subtitles=art.querySelector('.subtitles');
const duration=12;
const dialogue=[
  {at:0,who:'mic',line:'Can you hear me?',hits:[.16,.49,.88,1.18,1.47]},
  {at:3,who:'voice',line:'Loud and clear.',hits:[.13,.38,.71,1.05,1.31]},
  {at:6,who:'mic',line:'Which light is yours?',hits:[.16,.54,.83,1.12,1.46,1.7]},
  {at:9,who:'voice',line:'The blue one. Right here.',hits:[.14,.46,.84,1.38,1.7,1.97]}
];
const frame={music:false,levels:Array(5).fill(0),hues:[.92,.08,.08,.55,.71],mouth:0,reply:0,time:0,person:true};
let room, inView=true, available=true;
const shownArt=art.querySelector('svg');
const speaker=byId('speaker'),words=byId('words');
const timecode=s=>'0:'+String(Math.floor(s)).padStart(2,'0');
function voiceFrame(){
  const both=mode==='conversation';
  const phrase=both?dialogue[Math.floor(speech/3)]:dialogue[(mode==='voice'?1:0)+2*(Math.floor(speech/3)%2)];
  // The two single-voice controls leave the scripted exchange unchanged. — GPT-6.3 Astra
  const local=both?speech-phrase.at:speech%3;
  const who=phrase.who;
  const pulse=width=>Math.max(...phrase.hits.map((at,i)=>(i%2?.73:1)*Math.exp(-(((local-at)/width)**2))));
  const strength=both ? .9 : cues[who].value/100;
  const brightness=strength*((both||playing) ? .08+.92*pulse(.215) : 1);
  frame.person=who==='mic';
  frame.mouth=frame.person?strength*pulse(.102):0;
  frame.reply=frame.person?0:brightness;
  frame.levels.fill(.06);
  frame.levels[frame.person?2:3]=brightness;
  if(words.textContent!==phrase.line){
    speaker.textContent=frame.person?'You':'Codex';
    words.textContent=phrase.line;
    subtitles.dataset.who=who;
  }
  if(both){
    level.value=String(speech);
    const clock=timecode(speech);
    if(byId('value').textContent!==clock){
      byId('value').textContent=clock;
      level.setAttribute('aria-valuetext',clock+', '+speaker.textContent+' — '+phrase.line);
    }
  }
}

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
  frame.music=mode==='music';
  frame.time=frame.music?beat*60/show.tempo:speech;
  if(!frame.music){
    voiceFrame();
    lamps.forEach((lamp,i)=>{
      lamp.style.opacity=.12+.88*frame.levels[i];
      lamp.style.filter='none';
    });
    drawRoom();
    return;
  }
  const cursor=beat*show.rate, index=Math.floor(cursor), blend=cursor-index;
  const {frames,sections}=selected;
  const read=(frame,i)=>strength(frames,frame,i);
  lamps.forEach((lamp,i)=>{
    const amount=read(index,i*2)*(1-blend)+read(index+1,i*2)*blend;
    const a=read(index,i*2+1), b=read(index+1,i*2+1);
    const hue=a+(((b-a+384)%256)-128)*blend;
    frame.levels[i]=amount/255;
    frame.hues[i]=hue/256;
    lamp.style.opacity=.10+.9*amount/255;
    lamp.style.filter='hue-rotate('+Math.round(hue*360/256-[195,0,0,195,300][i])+'deg)';
  });
  drawRoom();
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
  if(!inView&&!source){last=0;animation=0;return}
  const seconds=last?Math.min((t-last)/1000,.15):0;
  if(mode==='music'){
    beat=source?((audio.currentTime-origin)*cues.music.value/60)%show.beats:
      (beat+seconds*cues.music.value/60)%show.beats;
  } else speech=(speech+seconds)%duration;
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
  sound.title=audible?'Mute the demo track':'Play the demo track';
  sound.setAttribute('aria-pressed',String(audible));
}
function run(next){
  playing=next;
  last=0;
  cancelAnimationFrame(animation);
  play.textContent=playing?'Pause':'Play';
  play.title=play.textContent+' preview';
  play.setAttribute('aria-label',play.title);
  syncSound();
  animation=playing?requestAnimationFrame(tick):0;
}
function display(){
  if(mode==='conversation'){paint();return}
  const n=cues[mode].value;
  byId('value').textContent=n+(mode==='music'?' BPM':'%');
  level.setAttribute('aria-valuetext',n+(mode==='music'?' beats per minute':' percent'));
  paint();
}
function select(next){
  mode=next;beat=0;speech=0;last=0;
  subtitles.hidden=mode==='music';
  frame.hues.splice(0,5,.92,.08,.08,.55,.71);
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  byId('music-controls').hidden=byId('now').hidden=mode!=='music';
  const cue=cues[mode];
  if(mode==='music')choose();
  else {audible=false;byId('caption').textContent=cue.caption}
  level.labels[0].textContent=cue.name;
  level.title=cue.help;
  level.step=mode==='conversation' ? .01 : 1;
  level.max=mode==='conversation'?duration-.01:mode==='music'?170:100;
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
level.oninput=()=>{
  if(mode==='conversation'){speech=Number(level.value);paint();return}
  cues[mode].value=Number(level.value);display();if(source)syncSound();
};
level.ondblclick=()=>{
  level.value=defaults[mode];
  level.dispatchEvent(new Event('input'));
};
motion.onchange=()=>{if(motion.matches)run(false)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)run(false)});
window.addEventListener('pagehide',()=>run(false));
select(embedded||location.hash==='#music'?'music':'conversation');
run(!motion.matches);
const canvas=byId('studio');
// Stop the frame loop below the fold unless it is following an audible track. — GPT-6.3 Astra
new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;
  if(inView&&playing&&!animation)animation=requestAnimationFrame(tick);
  if(inView&&!playing)drawRoom();
}).observe(art);
function drawRoom(){
  if(available&&inView)room?.draw(frame,playing);
}
function fallback(){
  available=false;
  canvas.hidden=true;shownArt.removeAttribute('aria-hidden');
  art.classList.remove('ready');
}
canvas.addEventListener('webglcontextlost',fallback);
canvas.addEventListener('webglcontextrestored',()=>{if(room){available=true;paint();reveal()}});
function reveal(){
  if(!available)return;
  canvas.hidden=false;
  shownArt.setAttribute('aria-hidden','true');
  art.classList.add('ready');
}
// The text and interactive fallback are ready while the 3D module downloads. — GPT-6.3 Astra
if(canvas.getContext('webgl2',{alpha:true,antialias:true})){
  import('./'+art.dataset.scene).then(({createStudio})=>{
    room=createStudio(canvas,art);
    paint();
    reveal();
  }).catch(()=>{room=undefined;fallback()});
}
