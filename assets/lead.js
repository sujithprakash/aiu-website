(() => {
  const cfg = window.AIU || {};
  window.dataLayer = window.dataLayer || [];
  if (/^GTM-[A-Z0-9]+$/.test(cfg.gtm || '')) {
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + cfg.gtm;
    document.head.append(s);
  }

  // Remember the campaign that brought the visitor in, for this browsing session.
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'msclkid'];
  const q = new URLSearchParams(location.search);
  let camp = {};
  try { camp = JSON.parse(sessionStorage.getItem('aiu_campaign') || '{}'); } catch {}
  if (KEYS.some(k => q.get(k))) {
    camp = {};
    KEYS.forEach(k => { if (q.get(k)) camp[k] = q.get(k).slice(0, 200); });
    camp.landing_page = location.pathname;
    camp.referrer = document.referrer;
  }
  try { sessionStorage.setItem('aiu_campaign', JSON.stringify(camp)); } catch {}

  const MSG = {
    name: 'Enter your full name.',
    email: 'Enter a valid email address, such as name@example.com.',
    phone: 'Enter your phone number with country code, such as +1 407 555 0100.',
    program: 'Choose a program.',
    consent: 'Tick this box so we can contact you.'
  };
  const okay = {
    name: v => v.trim().length > 1,
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: v => /^\+[\d\s().-]+$/.test(v.trim()) && /^\d{8,15}$/.test(v.replace(/\D/g, '')),
    program: v => !!v
  };

  document.querySelectorAll('form.lead').forEach(form => {
    const status = form.querySelector('.status'), btn = form.querySelector('button');
    const check = el => {
      const good = el.name === 'consent' ? el.checked : okay[el.name](el.value);
      el.setAttribute('aria-invalid', !good);
      form.querySelector('#' + el.getAttribute('aria-describedby')).textContent = good ? '' : MSG[el.name];
      return good;
    };
    const fields = [...form.querySelectorAll('[aria-describedby]')];
    fields.forEach(el => el.addEventListener('change', () => check(el)));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      status.textContent = '';
      const bad = fields.filter(el => !check(el));
      if (bad.length) { bad[0].focus(); return; }
      const d = new FormData(form);
      const lead = {
        name: d.get('name').trim(), email: d.get('email').trim(), phone: d.get('phone').trim(),
        program: d.get('program'), consent: 'yes', website: d.get('website'),
        source: form.dataset.src, page: location.pathname, ...camp
      };
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        if (!cfg.endpoint) throw new Error('Lead endpoint is not set in assets/config.js');
        // text/plain avoids a CORS preflight, which Apps Script does not answer.
        const r = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead) });
        const out = await r.json();
        if (!r.ok || !out.ok) throw new Error(out.error || 'Request failed');
        try { sessionStorage.setItem('aiu_lead', lead.program); } catch {}
        location.href = 'thank-you.html';
      } catch (err) {
        console.error(err);
        btn.disabled = false; btn.textContent = label;
        status.innerHTML = 'Your details were not sent. Please try again, or use our <a href="contact.html#form">contact form</a>.';
        if (form.dataset.brochure) {
          const a = document.createElement('a');
          a.href = form.dataset.brochure; a.textContent = 'Open the brochure without sending';
          status.append(document.createElement('br'), a);
        }
      }
    });
  });

  // Any [data-lead] link opens the pop-up form.
  const box = document.querySelector('dialog.modal');
  if (box && box.showModal) {
    const form = box.querySelector('form');
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-lead]');
      if (!a) return;
      e.preventDefault();
      box.querySelector('h2').textContent = a.dataset.lead;
      form.dataset.src = a.dataset.src;
      form.dataset.brochure = a.dataset.brochure || '';
      form.querySelector('button').textContent = a.dataset.brochure ? 'Get the brochure' : 'Submit enquiry';
      form.querySelector('.status').textContent = '';
      const want = {"dba": "DBA in Strategic Leadership", "edd": "Doctor of Education (EdD)", "phd-it": "PhD in Information Technology", "mba": "MBA in International Business", "ms": "MS in Data Analytics", "med": "Master of Education (MEd)", "bba": "Bachelor of Business Administration", "bsit": "BS in Information Technology", "cert-agentic-ai": "Professional Certificate in Agentic AI", "cert-ai-finance": "Advanced Certificate in AI for Accounting & Finance", "cert-data-analytics": "Professional Certificate in Data Analytics", "certificates": "Short course (non-credit)"}[a.dataset.progSel];
      if (want) form.elements.program.value = want;
      document.querySelector('.nudge')?.remove();
      box.showModal();
    });
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('.x')) box.close(); });
  }

  // One gentle prompt per visit, on larger screens, after real reading.
  const nudge = document.querySelector('.nudge');
  let seen = false;
  try { seen = !!sessionStorage.getItem('aiu_nudge'); } catch {}
  if (nudge && !seen && innerWidth > 1000) {
    const show = () => {
      if (scrollY < (document.body.scrollHeight - innerHeight) * .5 || box?.open) return;
      nudge.hidden = false;
      try { sessionStorage.setItem('aiu_nudge', '1'); } catch {}
      removeEventListener('scroll', show);
    };
    addEventListener('scroll', show, { passive: true });
    nudge.querySelector('.x').onclick = () => nudge.remove();
  }

  // Faculty LinkedIn links.
  document.querySelectorAll('[data-li]').forEach(a => {
    const u = (cfg.linkedin || {})[a.dataset.li];
    if (u && /^https:\/\/([a-z]+\.)?linkedin\.com\//.test(u)) { a.href = u; a.querySelector('span').textContent = 'LinkedIn profile'; }
  });

  // Conversion fires once per lead, and only after a real submission.
  const ty = document.querySelector('#thanks');
  if (ty) {
    let p = '';
    try { p = sessionStorage.getItem('aiu_lead') || ''; sessionStorage.removeItem('aiu_lead'); } catch {}
    if (p) {
      dataLayer.push({ event: 'generate_lead', program: p });
      document.querySelectorAll('[data-prog]').forEach(a => { if (a.dataset.prog !== p) a.hidden = true; });
    }
  }
})();
