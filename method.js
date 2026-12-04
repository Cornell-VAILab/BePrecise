// Animated method figure: the parts of the paper figure (overleaf/figures/method.pptx) appear step by step, from the
// input noise and text prompt, through the attribute encoder, to the two injection paths and a close-up of the zero-init gate.
// Every frame is a function of one clock t (as in teaser.js), so the bar on the card's bottom edge can scrub it; a click
// on the card pauses or resumes it. In the SVG, data-s is an element's step, data-d its delay in that step (ms) and
// data-u when it hides again (ms after the step starts).
(() => {
  const root = document.getElementById('method-anim');
  if (!root) return;
  const card = root.querySelector('.mf-card');
  const svg = root.querySelector('.mf-svg');
  const seek = root.querySelector('.tz-seek');
  const step = root.querySelector('.mf-step');
  const status = root.querySelector('[role=status]');

  const STEPS = [   // start (ms), narration
    [0, 'Generation starts from Gaussian noise <i>z<sub>T</sub></i>, denoised by a <b>frozen</b> pretrained generator.'],
    [2600, 'The text prompt <b><i>p</i></b> is encoded by the frozen text encoder and processed through the original cross-attention.'],
    [5200, 'Next come the <b>structured attributes</b> <i>a</i>: <span class="attr-numerical">numerical</span> values and <span class="attr-categorical">categorical</span> labels.'],
    [8000, 'Each field has its own encoder <i>f<sub>i</sub></i>: Fourier features for numbers and an embedding table for categories.'],
    [11000, 'A cross-attribute encoder jointly processes all tokens, allowing each token <span class="attribute-tokens"><i>e<sub>i</sub></i></span> to encode both its own value and its dependencies on the others.'],
    [15200, '<b>Global conditioning:</b> the summary token <i class="summary-token">s</i> is projected and added to the timestep embedding, which then modulates the backbone features through AdaLN.'],
    [18400, '<b>Attribute cross-attention:</b> a cloned branch is introduced to incorporate the attribute tokens <span class="attribute-tokens"><i>e</i><sub>1</sub>…<i>e<sub>K</sub></i></span> while preserving the backbone\'s original text conditioning.'],
    [21600, '<b>Zero-initialized gate:</b> the attribute cross-attention output is scaled by tanh(<i>γ</i>), with <i>γ</i> = 0 at initialization, allowing the model to gradually incorporate the new conditioning while preserving the pretrained behavior early in training.'],
    [29100, 'The conditioned generator repeats this for <i>T</i> denoising steps to produce the output <i>ẑ</i><sub>0</sub>.'],
  ];
  const FOCUS = [21600, 29100];   // the gate close-up dims everything else
  const RAMP = [23900, 27400];    // gamma grows from 0 during this window
  const GMAX = 2.5, TOTAL = 35600, END = 32100;
  seek.max = TOTAL;

  const items = [...svg.querySelectorAll('[data-s]')].map(el => {
    const start = STEPS[+el.dataset.s - 1][0];
    return {el, at: start + +(el.dataset.d || 0), until: el.dataset.u ? start + +el.dataset.u : Infinity};
  });
  const gatePath = svg.querySelector('#mf-gate-path');
  const dot = svg.querySelector('#mf-gate-dot');
  const phases = [svg.querySelector('.mf-phase0'), svg.querySelector('.mf-phase1')];
  const plot = {x0: +dot.getAttribute('cx'), y0: +dot.getAttribute('cy'), w: 205, h: 165};

  const ease = x => x * x * (3 - 2 * x);
  let shown = -1;
  function render(t) {
    for (const {el, at, until} of items) el.classList.toggle('on', t >= at && t < until);
    const focus = t >= FOCUS[0] && t < FOCUS[1];
    svg.classList.toggle('mf-focus', focus);
    const gamma = GMAX * ease(Math.min(Math.max((t - RAMP[0]) / (RAMP[1] - RAMP[0]), 0), 1));
    const k = Math.tanh(gamma) / Math.tanh(GMAX);
    gatePath.style.opacity = focus ? (0.12 + 0.88 * k).toFixed(3) : '';
    dot.setAttribute('cx', (plot.x0 + plot.w * gamma / GMAX).toFixed(1));
    dot.setAttribute('cy', (plot.y0 - plot.h * Math.tanh(gamma)).toFixed(1));
    phases[0].style.display = gamma > 0 ? 'none' : '';
    phases[1].style.display = gamma > 0 ? '' : 'none';
    let i = 0;
    while (i + 1 < STEPS.length && t >= STEPS[i + 1][0]) i++;
    if (i !== shown) {
      shown = i;
      step.innerHTML = `<span class="mf-step-n">${i + 1}/${STEPS.length}</span> ${STEPS[i][1]}`;
    }
    seek.value = t;
    seek.style.setProperty('--p', `${100 * t / TOTAL}%`);
  }

  let t = 0, playing = true, visible = false, last = 0;
  function setPlaying(on, showPauseIcon = !on) {
    playing = on;
    card.classList.toggle('tz-paused', showPauseIcon);
    status.textContent = showPauseIcon ? 'Method animation paused' : '';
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

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {   // start on the finished figure
    setPlaying(false, false);
    t = END;
  }
  render(t);
  new IntersectionObserver(([entry], io) => {   // the figure's images load once it is about to scroll into view
    if (!entry.isIntersecting) return;
    svg.querySelectorAll('image[data-href]').forEach(im => im.setAttribute('href', im.dataset.href));
    io.disconnect();
  }, {rootMargin: '300px 0px'}).observe(card);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, {threshold: 0.35}).observe(card);
  (function frame(now) {   // the clock only advances while the figure is on screen and playing
    if (playing && visible && last) {
      t = (t + Math.min(now - last, 100)) % TOTAL;
      render(t);
    }
    last = now;
    requestAnimationFrame(frame);
  })(0);
})();
