const menu = document.querySelector('.menu'), nav = document.querySelector('.nav');
function setMenu(open) {
  nav.style.top = document.querySelector('header.top').getBoundingClientRect().bottom + 'px';
  nav.classList.toggle('on', open);
  document.querySelector('.shade').classList.toggle('on', open);
  document.body.classList.toggle('lock', open);
  menu.setAttribute('aria-expanded', open);
  menu.querySelector('span').textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => setMenu(!nav.classList.contains('on'));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('on')) { setMenu(false); menu.focus(); }
});
document.querySelector('.shade').onclick = () => setMenu(false);
nav.querySelectorAll('a').forEach(a => a.onclick = () => setMenu(false));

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

// Phones: footer groups start folded.
if (matchMedia('(max-width:640px)').matches) document.querySelectorAll('.fold').forEach(d => d.open = false);

// Degree tabs on the home page (arrow keys move between tabs).
document.querySelectorAll('.tabs').forEach(box => {
  const tabs = [...box.querySelectorAll('[role=tab]')];
  const pick = (i, focus) => tabs.forEach((t, j) => {
    t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = i !== j;
    if (focus && i === j) t.focus();
  });
  tabs.forEach((t, i) => {
    t.onclick = () => pick(i);
    t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) pick((i + d + tabs.length) % tabs.length, true); };
  });
  pick(0);
});
