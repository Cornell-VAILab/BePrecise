// Animated teaser: a drum of CT attributes rolls to "draw" sex, then lung nodule volume, and each
// draw reveals its text-only vs. ours comparison (images from overleaf/figures/teaser/teaser.pptx).
// Every frame is a function of one clock t, so the bar on the card's bottom edge can scrub it; a click on the card pauses or resumes it.
(() => {
  const root = document.getElementById('teaser');
  if (!root) return;
  const card = root.querySelector('.tz-card');
  const reel = document.getElementById('tz-reel');
  const seek = document.getElementById('tz-seek');
  const status = document.getElementById('tz-playback-status');
  const panels = {sex: document.getElementById('tz-sex'), nodule: document.getElementById('tz-nodule')};

  // Same rows as the paper teaser, continued with further CT-RATE fields so the drum can turn.
  const ATTRS = [
    ['Emphysema', 'absent / present'], ['Atelectasis', 'absent / present'], ['Pleural effusion volume', 'ml'],
    ['Sex', 'F / M', 'sex'], ['Lung nodule volume', 'mm³', 'nodule'], ['Cardiomegaly', 'absent / present'],
    ['Lung opacity', 'absent / present'], ['Hiatal hernia', 'absent / present'], ['Age', 'yrs'],
    ['Consolidation', 'absent / present'], ['Bronchiectasis', 'absent / present'],
    ['Pericardial effusion', 'absent / present'],
  ];
  const N = ATTRS.length;
  const INDEX = {sex: 3, nodule: 4};

  // Timeline (ms). Each draw: the drum rolls, lands, then the panel builds up step by step:
  // header, text-only images, the question, text-only verdict (✗), our images, our verdict (✓).
  const REVEAL = [['on-head', 0], ['on-a', 350], ['on-q', 950], ['on-b', 1950], ['on-c', 3250], ['on-d', 3850]];
  const DRAWS = [
    {key: 'sex', roll: [300, 2600], from: INDEX.nodule, to: INDEX.sex + 2 * N, reveal: 3000},
    {key: 'nodule', roll: [8550, 10450], from: INDEX.sex, to: INDEX.nodule + N, reveal: 10850},
  ];
  const TOTAL = 21000;
  const END = 15900;  // everything shown; the reduced-motion and initial state
  seek.max = TOTAL;

  const rows = ATTRS.map(([name, value, key]) => {
    const row = document.createElement('div');
    row.className = 'tz-row';
    const label = document.createElement('span');
    label.textContent = name;
    const unit = document.createElement('span');
    unit.className = 'v';
    unit.textContent = value;
    row.append(label, unit);
    reel.append(row);
    return row;
  });

  // Drum geometry: rows sit on a cylinder seen side-on; about 11 rows are on the visible face.
  const STEP = Math.PI / 2 / 5.5;
  let height = 300, rowH = 34, radius = 120, offset = INDEX.nodule;
  function measure() {
    height = reel.clientHeight;
    rowH = Math.max(24, height / 7.6);
    radius = rowH / STEP * 0.94;
    reel.style.setProperty('--rowh', `${rowH}px`);
    place();
  }
  function place() {
    rows.forEach((row, i) => {
      let d = ((i - offset) % N + N) % N;
      if (d > N / 2) d -= N;
      const angle = d * STEP;
      if (Math.abs(angle) >= Math.PI / 2) {
        row.style.visibility = 'hidden';
        return;
      }
      const c = Math.cos(angle);
      row.style.visibility = '';
      row.style.transform = `translateY(${height / 2 + radius * Math.sin(angle) - (rowH - 6) / 2}px) scaleY(${c})`;
      row.style.opacity = (0.12 + 0.88 * c * c).toFixed(3);
    });
  }

  const ease = x => 1 - (1 - x) ** 4;
  function render(t) {
    offset = INDEX.nodule;
    let rolling = false;
    for (const draw of DRAWS) {
      const [a, b] = draw.roll;
      if (t >= a) offset = t >= b ? draw.to : draw.from + (draw.to - draw.from) * ease((t - a) / (b - a));
      if (t >= a && t < draw.reveal) rolling = true;
      rows[INDEX[draw.key]].classList.toggle(`pick-${draw.key}`, t >= b);
      for (const [cls, at] of REVEAL) panels[draw.key].classList.toggle(cls, t >= draw.reveal + at);
    }
    place();
    reel.classList.toggle('rolling', rolling);
    seek.value = t;
    seek.style.setProperty('--p', `${100 * t / TOTAL}%`);
  }

  let t = 0, playing = true, visible = false, last = 0;
  function setPlaying(on, showPauseIcon = !on) {
    playing = on;
    card.classList.toggle('tz-paused', showPauseIcon);
    status.textContent = showPauseIcon ? 'Teaser paused' : '';
    if (on) card.classList.remove('tz-seeking');
  }
  function jump(to) {   // hide the pause icon while scrubbing
    setPlaying(false, false);
    card.classList.add('tz-seeking');
    t = to;
    render(t);
  }
  seek.oninput = () => jump(+seek.value);
  seek.onchange = () => setPlaying(false);
  seek.onkeydown = e => {
    if (e.key !== ' ') return;
    e.preventDefault();
    setPlaying(!playing);
  };
  let downOnSeek = false;   // a drag that starts on the bar and ends over the card must not toggle play
  card.onpointerdown = e => { downOnSeek = e.target === seek; };
  card.onclick = () => { if (!downOnSeek) setPlaying(!playing); };

  new ResizeObserver(measure).observe(reel);
  measure();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {   // start on the finished figure
    setPlaying(false, false);
    t = END;
  }
  render(t);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, {threshold: 0.35}).observe(root);
  (function frame(now) {   // the clock only advances while the teaser is on screen and playing
    if (playing && visible && last) {
      t = (t + Math.min(now - last, 100)) % TOTAL;
      render(t);
    }
    last = now;
    requestAnimationFrame(frame);
  })(0);
})();
