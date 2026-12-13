// Silent illustration only. This preview never opens audio devices or contacts a bridge.
const lamps=['left','middle','right'].map(id=>document.getElementById(id));
const tempo=document.getElementById('tempo'),play=document.getElementById('play');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const words={music:'Light moves from lamp to lamp with the beat.',mic:'Your voice lifts a warm accent above the sofa.',voice:'Codex audio brings in a cool second colour during a call.'};
let mode='music',playing=false,beat=0,last=0,animation=0;
function paint(){
  const wave=x=>.5+.5*Math.cos(x*Math.PI*2);
  const voice=.26+.74*wave(beat/3)*(.62+.38*wave(beat*1.45));
  lamps.forEach((lamp,i)=>{
    const amount=mode==='music'?wave(beat/4-i/3):i===1?voice:0;
    lamp.style.opacity=mode==='music'?.28+amount*.72:i===1?.36+.64*amount:.17;
  });
  lamps[1].firstElementChild.setAttribute('fill','url(#'+({music:'rose',mic:'peach',voice:'blue'})[mode]+')');
}
function tick(t){
  if(last)beat+=Math.min(t-last,80)*(mode==='music'?Number(tempo.value):92)/60000;
  last=t;paint();animation=requestAnimationFrame(tick);
}
function run(next){
  playing=next;last=0;cancelAnimationFrame(animation);
  play.textContent=playing?'Pause':'Play';
  play.setAttribute('aria-label',play.textContent+' preview');
  if(playing)animation=requestAnimationFrame(tick);
  else paint();
}
for(const button of document.querySelectorAll('[data-mode]')){
  button.addEventListener('click',()=>{
    mode=button.dataset.mode;beat=0;
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b===button));
    document.getElementById('caption').textContent=words[mode];
    tempo.disabled=mode!=='music';
    document.getElementById('bpm').textContent=mode==='music'?tempo.value+' BPM':'Speech';
    paint();
  });
}
play.addEventListener('click',()=>run(!playing));
tempo.addEventListener('input',()=>{document.getElementById('bpm').textContent=tempo.value+' BPM';tempo.setAttribute('aria-valuetext',tempo.value+' beats per minute')});
motion.addEventListener('change',()=>{if(motion.matches)run(false)});
run(!motion.matches);
