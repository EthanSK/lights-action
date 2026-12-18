// The performance and original synth loop also drive the voice studio.
// Both come from render.mjs and loop.js. No separate catalogue or device access. — GPT-6.3 Astra
(() => {
  if (typeof show === 'undefined' || !show.samples?.length) return;
  const get = id => document.getElementById(id);
  const preview = get('preview'), picker = get('pattern'), cuts = get('cuts');
  const play = get('play'), sound = get('sound'), slider = get('position');
  const visual = document.querySelector('.performance');
  const fixtures = [...document.querySelectorAll('.fixture')];
  const strength = musicIntensity(paint);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const samples = new Map(show.samples.map(item => {
    picker.add(new Option(item.title, item.id));
    return [item.id, {...item, cuts:item.cuts?.map(s=>atob(s)), frames:item.data?.map(s=>atob(s))}];
  }));
  const fixed = [...samples.values()].filter(item => item.frames && item.id !== 'match');
  const seconds = show.beats * 60 / show.tempo;
  slider.max = seconds;
  const graph = document.querySelector('.seek canvas');
  const pen = graph.getContext('2d');
  const steps = bars();
  let sample, shuffled;
  let playing = false, audible = false, visible = true;
  let audio, buffer, source, offset = 0, started = 0, frame = 0, lastPaint = 0;
  let lastBar, lastPart, soundAttempt = 0;

  // A visitor's click is the only path to creating an audio context. — GPT-6.3 Astra
  play.addEventListener('click', () => run(!playing));
  sound.addEventListener('click', async () => {
    if (audible) { mute(); return; }
    const attempt = ++soundAttempt;
    try {
      audio ||= new AudioContext();
      await audio.resume();
      if (attempt !== soundAttempt || document.hidden || !visible) return;
      buffer ||= createLoop(audio);
      offset = position();
      audible = true;
      run(true);
      preview.querySelector('.error').textContent = '';
    } catch {
      mute();
      preview.querySelector('.error').textContent = 'Sound unavailable. You can still try the lights.';
    }
  });
  picker.addEventListener('change', choose);
  cuts.addEventListener('change', paint);
  slider.addEventListener('input', () => seek(+slider.value));
  slider.addEventListener('dblclick', () => seek(0));
  motion.addEventListener('change', () => { if (motion.matches) run(false); });
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', () => { run(false); mute(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  }).observe(visual);
  choose();
  preview.hidden = false;
  run(!motion.matches && !document.hidden);

  function choose() {
    sample = samples.get(picker.value);
    if (!sample.frames) {
      const others = fixed.filter(item => item !== shuffled);
      sample = shuffled = others[Math.floor(Math.random() * others.length)];
    }
    get('caption').textContent = sample.detail;
    lastPart = '';
    paint();
  }

  function position() {
    if (!playing || !visible || document.hidden) return offset;
    return elapsed();
  }

  function elapsed() {
    const now = source ? audio.currentTime : performance.now() / 1000;
    return (offset + now - started) % seconds;
  }

  function seek(time) {
    offset = time;
    resetClock();
    paint();
  }

  function mute() {
    soundAttempt++;
    offset = position();
    audible = false;
    resetClock();
    paint();
  }

  function run(next) {
    if (playing && !next) offset = position();
    playing = next;
    if (!next) soundAttempt++;
    play.title = next ? 'Pause preview' : 'Play preview';
    play.setAttribute('aria-label', play.title);
    play.classList.toggle('playing', next);
    resetClock();
    paint();
  }

  function visibility() {
    const suspended = document.hidden || !visible;
    if (suspended && frame) {
      offset = elapsed();
      if (audible) run(false);
      resetClock();
    } else if (!suspended && !frame && playing) resetClock();
  }

  function resetClock() {
    if (source) { source.stop(); source.disconnect(); source = null; }
    cancelAnimationFrame(frame);
    frame = 0;
    sound.setAttribute('aria-pressed', String(audible));
    sound.title = audible ? 'Mute the demo track' : 'Play the demo track';
    if (!playing || document.hidden || !visible) return;
    if (audible) {
      source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(audio.destination);
      started = audio.currentTime;
      source.start(started, offset);
    } else started = performance.now() / 1000;
    frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (now - lastPaint > 1000 / 45) {
      lastPaint = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function paint() {
    const time = position();
    const beat = time * show.tempo / 60;
    // The app exports a distinct whole-beat performance for Cut on beats.
    const useCuts = cuts.checked && sample.cuts;
    const frames = useCuts ? sample.cuts : sample.frames;
    const cursor = useCuts ? Math.floor(beat) : beat * show.rate;
    const tick = Math.floor(cursor), t = cursor - tick;
    const read = (n, i) => strength(frames,n,i);
    fixtures.forEach((lamp, i) => {
      const amount = ((1 - t) * read(tick, i * 2) + t * read(tick + 1, i * 2)) / 255;
      const from = read(tick, i * 2 + 1), to = read(tick + 1, i * 2 + 1);
      const colour = from + (((to - from + 384) % 256) - 128) * t;
      const hue = Math.round((colour / 256) * 360);
      lamp.style.color = 'hsl(' + hue + ' 96% ' + Math.round(44 + amount * 21) + '%)';
      lamp.style.opacity = (.43 + .57 * amount).toFixed(2);
    });
    const section = sample.sections.filter(([at]) => at <= (useCuts ? tick : beat)).at(-1)[1];
    const pattern = samples.get(section).title;
    const title = picker.value === 'match' || picker.value === 'shuffle'
      ? samples.get(picker.value).title + ' picked ' + pattern
      : pattern;
    if (lastPart !== title) { lastPart = title; get('section').textContent = title + ' · '; }
    const state = !playing ? 'Preview paused' : audible ? 'Sound on' : 'Silent preview';
    if (get('state').textContent !== state) get('state').textContent = state;
    const stamp = Math.floor(time);
    const clock = '0:' + String(stamp).padStart(2, '0');
    if (get('time').textContent !== clock) {
      get('time').textContent = clock;
      slider.setAttribute('aria-valuetext', stamp + ' seconds');
    }
    slider.value = time;
    draw(time / seconds);
  }

  // The bar heights summarise this score, including the build and return. — GPT-6.3 Astra
  function bars() {
    const score = samples.get('match').frames[show.intensities.indexOf(50)];
    return Array.from({length: show.beats * 2}, (_, i) => {
      const base = Math.floor(i * show.rate / 2) * show.count * 2;
      let sum = 0;
      for (let j = 0; j < show.count; j++) sum += score.charCodeAt(base + j * 2);
      return 5 + (sum / (255 * show.count)) ** 2 * 52;
    });
  }

  function draw(ratio) {
    const bar = Math.floor(ratio * steps.length);
    if (!pen || lastBar === bar) return;
    lastBar = bar;
    pen.clearRect(0, 0, graph.width, graph.height);
    const unit = graph.width / steps.length;
    steps.forEach((height, i) => {
      pen.fillStyle = i <= bar ? '#ffaf86' : '#b5aaae';
      pen.fillRect(i * unit, (graph.height - height) / 2, unit * .68, height);
    });
  }
})();
