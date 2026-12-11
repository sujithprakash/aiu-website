// American Imperial University: site behaviour (2026 rebuild)
(() => {
  const hdr = document.querySelector('.hdr'), mn = document.querySelector('.mn'), burger = document.querySelector('.burger');
  const wide = () => matchMedia('(min-width:1001px)').matches;
  const closeAll = except => document.querySelectorAll('.mn>li>button[aria-expanded=true]').forEach(b => {
    if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.classList.remove('on'); }
  });
  document.querySelectorAll('.mn>li>button').forEach(b => {
    b.onclick = e => {
      e.stopPropagation();
      const open = b.getAttribute('aria-expanded') !== 'true';
      closeAll(b);
      b.setAttribute('aria-expanded', open);
      b.nextElementSibling.classList.toggle('on', open);
    };
  });
  document.addEventListener('click', e => { if (wide() && !e.target.closest('.mn')) closeAll(); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.mn>li>button[aria-expanded=true]');
    if (open) { closeAll(); open.focus(); }
    else if (mn.classList.contains('on')) setDrawer(false);
  });
  function setDrawer(on) {
    document.documentElement.style.setProperty('--hb', hdr.getBoundingClientRect().bottom + 'px');
    mn.classList.toggle('on', on); burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('lock', on);
  }
  burger.onclick = () => setDrawer(!mn.classList.contains('on'));
  mn.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { if (!wide()) setDrawer(false); closeAll(); }));
  addEventListener('scroll', () => hdr.classList.toggle('sh', scrollY > 8), { passive: true });

  // Program pages: highlight the section in view.
  const lk = [...document.querySelectorAll('.sub2 .lk a')];
  if (lk.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      lk.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      const on = lk.find(a => a.classList.contains('on')); if (on) on.parentElement.scrollTo({ left: on.offsetLeft - 20, behavior: 'smooth' });
    }), { rootMargin: '-45% 0px -50% 0px' });
    lk.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) io.observe(t); });
  }
  // Home: program level tabs.
  const tl = document.querySelector('.lt');
  if (tl) {
    const tabs = [...tl.querySelectorAll('[role=tab]')];
    const pick = t => tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    tabs.forEach((t, i) => {
      t.onclick = () => pick(t);
      t.onkeydown = e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pick(n); n.focus(); }
      };
    });
  }
})();

document.querySelectorAll('[data-arr]').forEach(b => b.onclick = () =>
  document.querySelector('.track').scrollBy({ left: +b.dataset.arr * 340, behavior: 'smooth' }));

const type = document.querySelector('#type');
if (type && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const words = JSON.parse(type.dataset.words);
  let i = 0, n = words[0].length, dir = 1;
  (function step() {
    type.textContent = words[i].slice(0, n);
    let wait = dir < 0 ? 45 : 85;
    if (dir < 0 && n === 0) { i = (i + 1) % words.length; dir = 1; }
    else if (dir > 0 && n === words[i].length) { dir = -1; n--; wait = 2200; }
    else n += dir;
    setTimeout(step, wait);
  })();
}

const finder = document.querySelector('#finder');
if (finder) finder.onchange = () => {
  const d = new FormData(finder), q = d.get('q'), g = d.get('g'), out = document.querySelector('#fit');
  if (!q || !g) return;
  const P = {
    dba: ['DBA in Strategic Leadership', 'Built for professionals with a master’s degree who want research and leadership depth.'],
    mba: ['MBA in International Business', 'Develops global business expertise, strategic thinking and cross-cultural management.'],
    ms: ['MS in Data Analytics', 'Develops data tools, machine learning and analytical research. A quantitative bachelor’s, or two years of related work, is needed.'],
    edd: ['Doctor of Education (EdD)', 'For experienced educators and leaders with a master’s degree and five or more years of experience.'],
    'phd-it': ['PhD in Information Technology', 'Research-intensive, for IT professionals with a master’s degree and five or more years of experience.'],
    med: ['Master of Education (MEd)', 'For education professionals with a bachelor’s degree, with three specializations.'],
    bba: ['Bachelor of Business Administration', '120 credits, fully online, with five business specializations.'],
    bsit: ['BS in Information Technology', '120 credits, fully online, with specializations in AI, data analytics, cybersecurity and networking.'],
    certificates: ['Certificates and short courses', 'Non-credit online programs in AI, data and FinTech, each under 40 hours. No degree needed.']
  };
  const M = { m: { r: 'dba', i: 'mba', d: 'ms', e: 'edd', t: 'phd-it', s: 'certificates' },
              b: { r: 'mba', i: 'mba', d: 'ms', e: 'med', t: 'ms', s: 'certificates' },
              h: { r: 'bba', i: 'bba', d: 'bsit', e: 'bba', t: 'bsit', s: 'certificates' },
              n: { r: 'certificates', i: 'certificates', d: 'certificates', e: 'certificates', t: 'certificates', s: 'certificates' } };
  const k = M[q][g], [t, p] = P[k];
  let note = '';
  if (q === 'b' && g === 'r') note = ' The DBA requires a master’s degree, so the MBA can come first.';
  if (q === 'b' && g === 't') note = ' The PhD in IT requires a master’s degree.';
  if (q === 'h' && g === 'e') note = ' The Master of Education needs a bachelor’s degree first.';
  if (q === 'n') note = ' Our degrees need at least a high school diploma or GED. Admissions can advise on next steps.';
  out.innerHTML = `<h3>${t}</h3><p>${p}${note} Admission is subject to review.</p><div class="btns"><a class="btn w" href="${k}.html">View program</a><a class="btn w" href="contact.html#form" data-lead="Talk to an advisor" data-prog-sel="${k}" data-src="program finder">Talk to an advisor</a></div>`;
};
