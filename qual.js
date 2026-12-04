// Qualitative viewers: real samples (window.QUAL, written by build_media.py) of Text only vs. Ours across attribute levels.
// Sprites tiles are autoplaying GIFs, satellite tiles images, and CT tiles slice sprite sheets driven by one shared slider.
(() => {
  const Q = window.QUAL;
  if (!Q) return;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const ICONS = {   // 24 px line icons: sliders for the attribute, stacked layers for the sample
    Attribute: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    Sample: '<path d="M12.8 2.2a2 2 0 0 0-1.6 0L2.6 6.1a1 1 0 0 0 0 1.8l8.6 3.9a2 2 0 0 0 1.6 0l8.6-3.9a1 1 0 0 0 0-1.8z"/>' +
            '<path d="m22 12.6-9.2 4.2a2 2 0 0 1-1.6 0L2 12.6M22 17.6l-9.2 4.2a2 2 0 0 1-1.6 0L2 17.6"/>',
  };
  function segment(name, labels, onPick) {   // icon + name as a prefix, then the button group
    const box = el('div', 'qv-ctl');
    const prefix = el('span', 'qv-ctl-label');
    prefix.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24">${ICONS[name]}</svg>`;
    prefix.append(name);
    const seg = el('div', 'qv-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', name);
    const buttons = labels.map((label, i) => {
      const b = el('button', null, label);
      b.type = 'button';
      b.onclick = () => onPick(i);
      seg.append(b);
      return b;
    });
    box.append(prefix, seg);
    return {box, set: (i, count = buttons.length) => buttons.forEach((b, j) => {
      b.hidden = j >= count;
      b.setAttribute('aria-pressed', String(i === j));
    })};
  }

  // Data use: nothing loads until a viewer is about to scroll into view, and then only the selected attribute and sample.
  // CT tiles first show their start slice (a ~6 KB poster); a sample's slice sheets (~2.3 MB) load once the slider is used.
  const sheetLoads = new Map();
  const loadImage = src => {
    if (!sheetLoads.has(src)) sheetLoads.set(src, new Promise(done => { const im = new Image(); im.onload = im.onerror = done; im.src = src; }));
    return sheetLoads.get(src);
  };

  for (const fig of document.querySelectorAll('.qv')) {
    const set = fig.dataset.set, tabs = Q[set], ct = set === 'ct', sheet = Q.ct_sheet;
    if (!tabs?.length) continue;
    const body = fig.querySelector('.qv-body');
    const note = fig.querySelector('[data-sweep-note]');
    let tab = 0, sample = 0, frame = 0, seen = false, scrubbed = false, imgs = [];
    const bar = el('div', 'qv-bar');
    const tabSeg = tabs.length > 1 ? segment('Attribute', tabs.map(t => t.label), i => { tab = i; sample = 0; render(); }) : null;
    const sampleCount = Math.max(...tabs.map(t => t.samples.length));
    const sampleSeg = segment('Sample', Array.from({length: sampleCount}, (_, i) => String(i + 1)), i => { sample = i; render(); });
    if (tabSeg) bar.append(tabSeg.box);
    bar.append(sampleSeg.box);
    const grid = el('div', 'qv-grid');
    const expect = el('p', 'qv-expect');   // what should change as the attribute grows; the caption says what the samples show
    body.append(bar, expect, grid);

    let seek, out, sheets = [];
    if (ct) {
      const row = el('div', 'qv-slice');
      const label = el('label', null, 'Slice');
      seek = el('input', 'qv-seek');
      Object.assign(seek, {type: 'range', min: 0, step: 1});
      seek.setAttribute('aria-label', 'Axial slice');
      label.htmlFor = seek.id = `qv-seek-${set}`;
      out = el('output');
      seek.oninput = () => { engage(); setFrame(+seek.value); };
      for (const type of ['pointerenter', 'pointerdown', 'focusin']) row.addEventListener(type, engage);
      row.append(label, seek, out);
      body.append(row);
    }

    function engage() {   // the reader is about to scrub: fetch the slice sheets of the shown sample
      if (scrubbed) return;
      scrubbed = true;
      loadSheets();
    }
    function loadSheets() {
      if (!seen || !scrubbed) return;
      for (const s of sheets) {
        if (s.ready) continue;
        loadImage(s.sheet).then(() => {
          s.ready = true;
          if (sheets.includes(s)) setFrame(frame);
        });
      }
    }

    function setFrame(f) {   // CT: one axial slice for every tile; badges give that slice's mask pixel count
      const t = tabs[tab], frames = t.slices[sample], start = t.starts[sample];
      frame = f;
      const x = f % sheet.cols, y = Math.floor(f / sheet.cols);
      const pos = `${100 * x / (sheet.cols - 1)}% ${100 * y / (sheet.rows - 1)}%`;
      for (const s of sheets) {
        if (seen) {
          s.style.backgroundImage = `url(${s.ready ? s.sheet : s.poster})`;
          s.style.backgroundSize = s.ready ? `${sheet.cols * 100}% ${sheet.rows * 100}%` : '100% 100%';
          s.style.backgroundPosition = s.ready ? pos : '0 0';
        }
        s.classList.toggle('qv-stale', !s.ready && f !== start);   // the poster shows the start slice only
        s.badge.textContent = `${s.px[f].toLocaleString('en-US')} px`;
      }
      seek.max = frames.length - 1;
      seek.value = f;
      seek.style.setProperty('--p', `${100 * f / (frames.length - 1)}%`);
      out.textContent = sheets.some(s => !s.ready) && f !== start ? 'loading slices…' : `${frames[f] + 1} / ${sheet.depth}`;
    }

    function render() {
      const t = tabs[tab], rows = t.samples[sample];
      tabSeg?.set(tab);
      sampleSeg.set(sample, t.samples.length);
      if (note) note.textContent = t.note ?? '';
      expect.hidden = !t.expect;
      expect.replaceChildren(el('strong', null, 'What to expect. '), t.expect ?? '');
      grid.style.gridTemplateColumns = `var(--qv-label) repeat(${t.levels.length}, minmax(0, 1fr))`;
      grid.replaceChildren(el('div'), Object.assign(el('div', 'qv-axis'), {textContent: t.label}));
      grid.append(el('div'), ...t.levels.map(l => el('div', 'qv-level', l)));
      sheets = [];
      imgs = [];
      scrubbed = false;   // each newly shown sample waits for its own slider use
      rows.forEach(row => {
        const kind = row.label === 'Ours' ? ' ours' : row.label === 'Ground truth' ? ' gt' : '';
        grid.append(el('div', 'qv-row' + kind, row.label));
        row.imgs.forEach((src, j) => {
          const tile = el('div', 'qv-tile' + kind + (set === 'sprites' ? ' px' : ''));
          const what = `${row.label}, ${t.label.toLowerCase()} ${t.levels[j]}`;
          if (ct) {
            const s = el('div', 'qv-ct');
            s.setAttribute('role', 'img');
            s.setAttribute('aria-label', what);
            Object.assign(s, {sheet: src, poster: row.posters[j], px: row.px[j]});
            s.badge = el('span', 'qv-badge');
            s.badge.style.color = t.color;
            sheets.push(s);
            tile.append(s, s.badge);
          } else {
            const img = el('img');
            Object.assign(img, {alt: what, decoding: 'async'});
            img.dataset.src = src;
            if (seen) img.src = src;
            imgs.push(img);
            tile.append(img);
          }
          if (row.badges) tile.append(el('span', 'qv-badge', row.badges[j]));
          grid.append(tile);
        });
      });
      if (ct) {
        setFrame(t.starts[sample]);
        loadSheets();
      }
    }

    render();
    new IntersectionObserver((entries, io) => {   // load the shown sample once the viewer is about to scroll into view
      if (!entries[0].isIntersecting) return;
      seen = true;
      imgs.forEach(img => { img.src = img.dataset.src; });
      if (ct) { setFrame(frame); loadSheets(); }
      io.disconnect();
    }, {rootMargin: '300px 0px'}).observe(fig);
  }
})();
