// Original 16-bar loop. Render only on request and use one playback clock for sound and light.
// No microphone, files, music services or network calls. — GPT-6.3 Astra
function createLoop(context) {
  const rate = 24000, seconds = 60 / show.tempo;
  const buffer = context.createBuffer(1, show.beats*seconds*rate, rate);
  const mix = buffer.getChannelData(0);
  const tau = 2*Math.PI;
  let seed = 913;
  function note(at, duration, midi, level, voice) {
    const start = Math.round(at*seconds*rate), length = Math.round(duration*seconds*rate);
    const hz = 440*2**((midi-69)/12);
    for(let i=0; i<length; i++) {
      const t = i/rate, progress = i/length, phase = tau*hz*t;
      const tail = Math.min(1,(length-i)/230);
      let value;
      if(voice==='kick') value = Math.sin(tau*(49*t+2.4*(1-Math.exp(-46*t))))*Math.exp(-12*t);
      else if(voice==='hat') {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        value=(seed/2147483648-1)*Math.exp(-48*t);
      } else if(voice==='pad') value = (Math.sin(phase)+.5*Math.sin(phase*1.004))*Math.sin(Math.PI*progress)**2;
      else value = (Math.sin(phase)+.24*Math.sin(phase*2))*Math.min(1,t*125)*Math.exp(-4*progress);
      mix[(start+i)%mix.length] += level*value*tail;
    }
  }
  const chords = [[50,53,57,60],[46,50,53,57],[53,57,60,64],[48,52,55,62]];
  for(let b=0;b<show.beats;b++){
    const chord=chords[Math.floor(b/4)%4];
    const build=b>=show.build&&b<show.drop, dance=b>=show.drop&&b<show.reprise;
    if(b%4===0) for(const n of chord) note(b,5,n,.045,'pad');
    const shift = [2,3,1,2,0,3,1,3][b%8];
    note(b+(b%2?.5:0),1.35,chord[shift]+12,.065,'keys');
    if(build){
      const density=b<show.drop-4?2:b<show.drop-2?4:8;
      for(let k=0;k<density;k++) note(b+k/density,.2,0,.02+.09*(b-show.build)/(show.drop-show.build),'hat');
      note(b,.65,chord[2]+12,.04,'keys');
    }
    if(dance){
      note(b,.9,0,.38,'kick');
      note(b+.5,.48,chord[0]-12,.18,'bass');
      note(b+.5,.26,0,.07,'hat');
      if(b%2===1) note(b,.32,0,.12,'hat');
    }
  }
  return buffer;
}
