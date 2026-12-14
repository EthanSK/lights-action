// “Let the room match your mind’s theatre.” A silent illustration without access to devices. — GPT-6.3 Astra
const byId=id=>document.getElementById(id);
const lamps=['left','middle','right'].map(byId);
const level=byId('level'),play=byId('play'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const cues={
  mic:{name:'Voice',value:78,colour:'peach',caption:byId('caption').textContent},
  voice:{name:'Reply',value:70,colour:'blue',caption:'The same lamp changes colour when Codex replies during a call.'},
  music:{name:'Tempo',value:116,colour:'peach',caption:'The middle light follows your voice. The other two follow the music. Pause to hold their colours.'}
};
let mode='mic',playing=false,beat=0,speech=0,last=0,animation=0;
function paint(){
  const wave=x=>.5+.5*Math.cos(x*Math.PI*2);
  const phrase=playing?.18+.82*wave(speech/4.7)*(.6+.4*wave(speech*1.35)):1;
  lamps.forEach((lamp,i)=>{
    if(i===1){
      const voice=mode==='music'?cues.mic:cues[mode];
      lamp.style.opacity=.12+.88*phrase*voice.value/100;
    }else{
      const phase=beat/4-i/4;
      lamp.style.opacity=mode==='music'?.28+.72*wave(phase):.18;
      lamp.style.filter=mode==='music'?'hue-rotate('+Math.round(beat*13+i*36)+'deg)':'none';
    }
  });
}
function tick(t){
  if(last){
    const minutes=Math.min(t-last,80)/60000;
    beat+=minutes*cues.music.value;
    speech+=minutes*92;
  }
  last=t;paint();animation=requestAnimationFrame(tick);
}
function run(next){
  playing=next;last=0;cancelAnimationFrame(animation);
  play.textContent=playing?'Pause':'Play';
  play.setAttribute('aria-label',play.textContent+' preview');
  if(playing)animation=requestAnimationFrame(tick);
}
function display(){
  const n=cues[mode].value;
  byId('value').textContent=n+(mode==='music'?' BPM':'%');
  level.setAttribute('aria-valuetext',n+(mode==='music'?' beats per minute':' percent'));
  paint();
}
function select(button){
  mode=button.dataset.mode;beat=0;
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b===button));
  const cue=cues[mode];
  byId('caption').textContent=cue.caption;
  level.labels[0].textContent=cue.name;
  level.max=mode==='music'?170:100;
  level.min=mode==='music'?72:0;
  level.value=cue.value;
  for(const surface of lamps[1].querySelectorAll('[fill^="url"]'))surface.setAttribute('fill','url(#'+cue.colour+')');
  display();
}
for(const button of document.querySelectorAll('[data-mode]'))button.addEventListener('click',()=>select(button));
play.addEventListener('click',()=>run(!playing));
level.addEventListener('input',()=>{cues[mode].value=Number(level.value);display()});
motion.addEventListener('change',()=>{if(motion.matches)run(false)});
select(document.querySelector('[data-mode][aria-pressed=true]'));
run(!motion.matches);
