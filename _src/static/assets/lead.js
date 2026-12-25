/* Shared by every page: saving a lead, the instant reply, the front desk chat and the reminder bar. No personal details live in this file. */
(function () {
  'use strict';
  const ENDPOINT = 'https://pgcahzxhuzqzqantvmpg.supabase.co/functions/v1/leads', HELLO = 'hello@aiengineered.co.uk';
  const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const low = t => t.charAt(0).toLowerCase() + t.slice(1), many = n => `${n} possible ${n === 1 ? 'leak' : 'leaks'}`;
  const FAIL = `That didn\u2019t send. Check your connection and try again, or email ${HELLO}.`;
  const S = { sent: null, typed: '' };
  // The home page replaces these with the visitor's own answers.
  const ctx = { kind: () => document.body.dataset.kind || '', answers: () => [], leaks: () => [], done: () => false, biz: () => '', people: () => 'customers', onChange: () => {} };

  /* Where they first landed and who sent them, kept for this visit only */
  let first = { landing: location.pathname, source: '' }, from = '';
  try { first = JSON.parse(sessionStorage.getItem('aie-first')) || null; } catch (e) { first = null; }
  if (!first) {
    const q = new URLSearchParams(location.search), utm = ['utm_source', 'utm_medium', 'utm_campaign'].map(k => q.get(k)).filter(Boolean).join(' / ');
    let ref = ''; try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h; } catch (e) { /* typed the address in */ }
    first = { landing: location.pathname, source: utm || ref || 'direct' }; from = q.get('utm_source') || ref || 'direct';
    try { sessionStorage.setItem('aie-first', JSON.stringify(first)); } catch (e) { /* private mode */ }
  }
  let mine = false; try { mine = !!localStorage.getItem('aie-desk'); } catch (e) { /* private mode */ }   // the owner's own visits aren't counted
  const track = (step, what) => { if (mine) return; try { navigator.sendBeacon(`${ENDPOINT}?step=${step}&path=${encodeURIComponent(what || location.pathname)}`); } catch (e) { /* never in the way */ } };
  if (!/^\/(desk|stop)\//.test(location.pathname)) { track('view'); if (from) track('from', from); }

  const contact = v => { v = v.trim(); if (/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(v)) return { email: v }; const d = v.replace(/[^\d+]/g, ''); return /^\+?\d{9,15}$/.test(d) && !/[a-z@]/i.test(v) ? { phone: d, shown: v } : null; };
  async function post(body) {
    const t0 = performance.now(), r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(String(r.status));
    return Object.assign(await r.json(), { secs: ((performance.now() - t0) / 1000).toFixed(1) });
  }
  const lead = (c, extra) => Object.assign({ email: c.email, phone: c.phone, kind: ctx.kind(), answers: ctx.answers(), landing: first.landing, source: first.source }, extra);

  /* One field first */
  function capture(el, id, label) {
    el.innerHTML = `<form class="lead" novalidate><label for="${id}">Email or mobile number<input id="${id}" autocomplete="email" autocapitalize="none" spellcheck="false" aria-describedby="${id}e"></label><label class="hp" aria-hidden="true">Leave this empty<input tabindex="-1" autocomplete="off"></label><div class="err" id="${id}e" role="alert"></div><button class="btn" type="submit">${label}</button></form>`;
    const f = el.firstChild, i = f.querySelector('input'), e = f.querySelector('.err'), b = f.querySelector('button'), hp = f.querySelector('.hp input');
    i.value = S.typed; i.oninput = () => { S.typed = i.value; };
    f.onsubmit = async x => {
      x.preventDefault(); const c = contact(i.value); i.classList.toggle('bad', !c); i.setAttribute('aria-invalid', String(!c));
      if (!c) { e.textContent = i.value.trim() ? 'That doesn\u2019t look like an email address or mobile number. Check it and try again.' : 'Add an email address or mobile number so we know where to send it.'; i.focus(); return; }
      e.textContent = ''; b.disabled = true; b.textContent = 'Sending';
      try { const r = await post(lead(c, { hp: hp.value })); S.sent = { email: c.email, phone: c.phone, shown: c.shown, ref: r.ref, secs: r.secs, emailed: r.emailed, step: 1 }; S.typed = ''; track('contact'); ctx.onChange(); boxes(); bar(); const h = $('#sent'); if (h) { h.closest('[data-box]').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); } }
      catch (z) { b.disabled = false; b.textContent = label; e.textContent = z.message === '429' ? `We already have your details, so you don\u2019t need to send them again. Anything to add? Email ${HELLO}.` : FAIL; }
    };
  }

  /* The box that asks, replies, then offers a fixed price. The phone number arrives from the server once the form is complete. */
  function boxes() { document.querySelectorAll('[data-box]').forEach(box); }
  function box(el) {
    const L = ctx.leaks(), n = L.length, s = S.sent, some = ctx.answers().some(Boolean);
    if (!s) {
      if (el.dataset.v === 'ask') return; el.dataset.v = 'ask';
      el.innerHTML = `<h2 class="h3">${el.dataset.title || 'Get your leak list'}</h2><p class="small gap">${el.dataset.sub || 'One field, no account, no phone call. The reply takes seconds.'}</p><div class="form-here"></div><p class="small" style="margin-top:14px">You\u2019ll get a reply and two follow-ups at most, with a way to stop in every message. <a href="/privacy/">Privacy</a></p>`;
      capture(el.querySelector('.form-here'), 'c-' + (el.id || 'box'), el.dataset.label || 'Send me my leak list'); return;
    }
    el.dataset.v = 'sent';
    const where = s.email ? (s.emailed === false ? `We have your address, ${esc(s.email)}, and a person will write to you within one working day.` : some ? `Your list is on its way to ${esc(s.email)}.` : `We\u2019ve written to ${esc(s.email)}.`) : `A person will message you on ${esc(s.shown || s.phone)} within one working day.${some ? ' Your list is on this page now.' : ''}`;
    el.innerHTML = `<h2 class="h3" tabindex="-1" id="sent">Replied in ${s.secs} seconds</h2>
    <div class="msg"><p>Thanks for checking your business with AiEngineered. ${where}</p><p>${n ? `You have ${many(n)}. Start here: ${low(L[0].l)}. The fix is ${L[0].f.startsWith('Google') ? L[0].f : low(L[0].f)}.` : ctx.done() ? 'Your answers look watertight, so we\u2019ll look for the less obvious leaks.' : 'Tell us which business it is and we\u2019ll run the check for you.'}</p><p>Sent automatically, day or night</p></div>
    ${s.step === 1 ? `<h3 class="h3" style="margin-top:28px">Want your fixed price?</h3><p class="small gap">One fix starts at \u00a3295, then \u00a339 a month. Tell us where to look and a person will check your business within one working day. You\u2019ll also get our direct number.</p>
    <form class="lead" id="more" novalidate><div class="pair"><label for="fBiz">Business name<input id="fBiz" autocomplete="organization" maxlength="120"></label><label for="fName">Your first name<input id="fName" autocomplete="given-name" maxlength="80"></label></div>
    <label for="fSite">Website, Instagram or Facebook<input id="fSite" autocomplete="url" autocapitalize="none" maxlength="200"></label>
    <label for="fOther">${s.email ? 'Mobile, if you\u2019d like a message instead' : 'Email, if you\u2019d like your list in writing'}<input id="fOther" autocomplete="${s.email ? 'tel' : 'email'}" maxlength="200"></label>
    <label class="tick" for="fAgain"><input id="fAgain" type="checkbox"><span>Remind me to check again in 30 days</span></label>
    <div class="err" id="moreE" role="alert"></div><button class="btn" type="submit">Check my business</button><button class="link" type="button" id="only" style="justify-self:start">Just the list, no follow-ups</button></form>`
      : s.step === 2 ? `<div class="msg"><p>Got it${s.name ? ', ' + esc(s.name) : ''}. We\u2019ll check ${esc(s.biz)} and send you a fixed price within one working day.</p>${s.ourPhone ? `<p>Rather talk? <a href="https://wa.me/${esc(s.wa)}">WhatsApp us</a> or call <a href="tel:+${esc(s.wa)}">${esc(s.ourPhone)}</a>.</p>` : ''}</div>` : '<p class="msg">Done. You\u2019ll get the list and nothing else.</p>'}
    ${s.step === 3 ? '' : `<h3 class="h3" style="margin-top:28px">You just used a 24-hour front desk</h3><p class="small gap">Your ${esc(ctx.people())} would get the same thing, in your name.</p>
    <ul class="after"><li><b>Now</b><span>You get an instant reply</span></li><li><b>Now</b><span>We get an alert on our phone</span></li>${s.email && n ? '<li><b>2 days</b><span>One follow-up, unless you\u2019ve answered</span></li><li><b>5 days</b><span>The last follow-up, then it stops</span></li>' : ''}${s.remind ? '<li><b>30 days</b><span>A reminder to check again, as you asked</span></li>' : ''}</ul>`}
    <p class="small" style="margin-top:22px">Know somebody whose business has gone quiet? <button class="link" type="button" id="share">Send them the free check</button></p>`;
    el.querySelector('#share').onclick = async () => {
      const d = { title: 'Free business leak check', text: 'This shows where a business is losing customers. Takes about a minute.', url: location.origin + '/?utm_source=shared' };
      if (navigator.share) { try { await navigator.share(d); } catch (z) { /* they closed it */ } } else window.open('https://wa.me/?text=' + encodeURIComponent(d.text + ' ' + d.url), '_blank', 'noopener');
    };
    const m = el.querySelector('#more'); if (!m) return; const g = i => m.querySelector(i); g('#fBiz').value = ctx.biz();
    m.onsubmit = async x => {
      x.preventDefault(); const v = i => g(i).value.trim(), err = g('#moreE'), b = g('.btn');
      if (!v('#fBiz')) { err.textContent = 'Add your business name so we know what to check.'; g('#fBiz').classList.add('bad'); g('#fBiz').focus(); return; }
      const o = v('#fOther') ? contact(v('#fOther')) : {}; if (!o) { err.textContent = 'Check the last contact detail, or leave it empty.'; g('#fOther').classList.add('bad'); g('#fOther').focus(); return; }
      err.textContent = ''; b.disabled = true; b.textContent = 'Sending';
      try { const r = await post({ ref: s.ref, name: v('#fName'), business: v('#fBiz'), site: v('#fSite'), remind: g('#fAgain').checked, email: o.email, phone: o.phone }); Object.assign(s, { step: 2, name: v('#fName'), biz: v('#fBiz'), remind: g('#fAgain').checked, ourPhone: r.phone, wa: r.wa }); track('details'); ctx.onChange(); boxes(); el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); $('#sent').focus({ preventScroll: true }); }
      catch (z) { b.disabled = false; b.textContent = 'Check my business'; err.textContent = FAIL; }
    };
    g('#only').onclick = async () => { try { await post({ ref: s.ref, listOnly: true }); s.step = 3; boxes(); } catch (z) { g('#moreE').textContent = FAIL; } };
  }

  /* Front desk: set answers only, so it can't make anything up */
  const Q = [
    ['What does it cost?', 'The check is free. One fix starts at \u00a3295, then \u00a339 a month. That covers the setup, hosting, small changes, repairs and a monthly report. Larger businesses cost more, and you get your exact price in writing first. There\u2019s a full list under \u201cPrices\u201d in the menu.', /cost|price|pricing|much|fee|charge|expensive|£|quote/],
    ['Do I need a new website?', 'No. Most fixes can be added to the site you have, or run from a link in your social media bio. If your site is the leak, we\u2019ll say so.', /website|site|instagram|wix|squarespace|wordpress|shopify/],
    ['How fast are the replies?', 'Website enquiries get an automatic reply in seconds, day or night. Phone calls and social media messages are only covered if we set those up for you.', /fast|quick|reply|respond|seconds|24|night|phone|missed call|dm|whatsapp/],
    ['Will it sound like a robot?', 'You agree the wording first, so it sounds like you. It tells people it\u2019s automated, and anything it can\u2019t answer comes to you.', /robot|bot|ai\b|automated|sound/],
    ['Can I stop?', 'Yes. Monthly plans stop with 30 days\u2019 notice, and you keep your domain, your content and your customer list.', /stop|cancel|contract|leave|notice|tied/],
    ['Do we have to talk on the phone?', 'No. Everything can be done by message or email if that suits you better.', /call|talk|meet|zoom|speak/],
    ['What kinds of business is this for?', 'Any business that takes enquiries, bookings or orders: clinics, salons, studios, trades, venues, firms, shops and anything in between.', /kind|type|business|salon|dent|clinic|tattoo|venue|trade|industry|for me|shop|firm/]];
  const MORE = [[/review/, 'Review requests go out automatically, to everybody. Google doesn\u2019t allow businesses to ask only the happy ones.'], [/book|deposit|calendar|no.?show/, 'People can pick a time, pay a deposit and land in your calendar. There\u2019s a demo under \u201cGet paid\u201d on the home page.'], [/google|seo|search|found|maps|chatgpt/, 'We set up your Google profile, your pages and the details AI tools read. Nobody can promise you first place, but being missing is fixable.'], [/leak|check|how.*work|what.*(you|this).*do/, 'Answer eight questions and you\u2019ll see where people slip away. We fix the biggest leak first, then keep it running.'], [/data|privacy|gdpr|details/, 'Your details are used to reply and follow up at most twice. They aren\u2019t sold, and you can ask to have them deleted.'], [/who|about|based|where/, 'AiEngineered is a small UK business that finds where other businesses lose customers, then fixes it. The full business details are linked at the bottom of every page.'], [/money|sales|revenue|profit|customers/, 'Start with the people who already contact you: reply faster, follow up and bring them back. The free check shows which of those is costing you most.'], [/long|when|days|weeks/, 'It depends on the fix. You get a delivery date in writing along with the price.'], [/^(hi|hello|hey|morning|evening)\b/, 'Hello. Ask about prices, how it works or what gets fixed.']];
  const desk = $('#desk');
  if (desk) {
    const log = $('#log'); let want = '';
    const bub = (t, me) => { const d = document.createElement('div'); d.className = 'bub ' + (me ? 'out' : 'in'); d.textContent = t; log.append(d); log.scrollTop = log.scrollHeight; };
    const say = t => { const p = document.createElement('p'); p.className = 'small'; p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; };
    const human = q => { want = q || 'Asked for a person'; bub('No problem. What\u2019s the best email or mobile number? A person will answer within one working day.'); $('#deskIn').focus(); };
    const ask = async t => {
      const t0 = performance.now(), x = t.toLowerCase(); bub(t, 1);
      if (want) {
        const c = contact(t);
        if (c) { const q = want; want = ''; try { const r = await post(lead(c, { question: q })); if (!S.sent) { S.sent = { email: c.email, phone: c.phone, shown: c.shown, ref: r.ref, secs: r.secs, emailed: r.emailed, step: 1 }; ctx.onChange(); boxes(); bar(); } track('chat'); bub('Thanks, that\u2019s with us. A person will answer within one working day.'); } catch (e) { want = q; bub(FAIL); } return; }
        if (/@|\d{5}/.test(t)) { bub('That doesn\u2019t look like an email address or mobile number. Try it once more.'); return; } want = '';
      }
      const person = /human|person|someone|somebody|speak to|real/.test(x);
      const a = person ? '' : (Q.find(q => q[0].toLowerCase() === x) || [])[1] || (MORE.slice(0, 3).find(m => m[0].test(x)) || [])[1] || (Q.find(q => q[2].test(x)) || [])[1] || (MORE.slice(3).find(m => m[0].test(x)) || [])[1];
      setTimeout(() => { if (a) { bub(a); say(`Answered in ${((performance.now() - t0) / 1000).toFixed(1)} seconds`); } else { if (!person) bub('I don\u2019t have an answer for that one, and I won\u2019t guess.'); human(t); } }, 350);
    };
    document.querySelectorAll('[data-desk]').forEach(b => { b.onclick = () => { if (!log.children.length) bub('Hi, this is the automated front desk. What would you like to know?'); desk.showModal(); }; });
    $('#closeDesk').onclick = () => desk.close(); desk.onclick = e => { if (e.target === desk) desk.close(); };
    $('#quick').innerHTML = ['Talk to a person', ...Q.slice(0, 5).map(q => q[0])].map(q => `<button type="button" class="chip">${q}</button>`).join(''); [...$('#quick').children].forEach(b => { b.onclick = () => ask(b.textContent); });
    $('#deskForm').onsubmit = e => { e.preventDefault(); const i = $('#deskIn'), t = i.value.trim(); if (t) { i.value = ''; ask(t); } };
  }

  /* Reminder bar: only while nothing has been sent, and never over the form itself */
  const near = {}; let barText = () => ['Free one-minute check', 'Get my leak list', $('#getcheck') ? '#getcheck' : '/'];
  function bar() { const b = $('#bar'); if (!b) return; const t = barText(); b.hidden = Object.values(near).some(Boolean) || !!S.sent; $('#barT').textContent = t[0]; $('#barB').textContent = t[1]; $('#barB').href = t[2]; }
  if ($('#bar')) { const o = new IntersectionObserver(e => { e.forEach(x => { near[x.target.id] = x.isIntersecting; }); bar(); }, { rootMargin: '-90px 0px 0px 0px' }); document.querySelectorAll('[data-nobar]').forEach(x => { near[x.id] = true; o.observe(x); }); }
  document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => { a.closest('details').open = false; }));

  window.Lead = { S, ctx, $, esc, low, many, calm, track, capture, boxes, bar, setBar: f => { barText = f; bar(); } };
  boxes();

  /* Missed enquiry calculator */
  const calc = $('#calc');
  if (calc) {
    const gbp = n => '£' + Math.round(n).toLocaleString('en-GB'), v = i => Math.max(0, parseFloat($(i).value) || 0);
    const run = () => { const m = v('#mQuiet') * Math.min(100, v('#mRate')) / 100 * v('#mVal'), y = m * 12; $('#mSum').textContent = `About ${gbp(m)} a month`; $('#mYear').textContent = `That\u2019s around ${gbp(y)} a year. ${v('#mQuiet')} missed enquiries \u00d7 ${Math.min(100, v('#mRate'))}% \u00d7 ${gbp(v('#mVal'))}.`; $('#mBack').textContent = `If you won back just one in four of those bookings, that would be about ${gbp(y / 4)} a year.`; };
    calc.addEventListener('input', run); run();
  }
  /* Business details: the address is stored reversed and encoded, and only written out when someone asks for it */
  const ab = $('#addrB');
  if (ab) ab.onclick = () => { const t = $('#addrT'); t.textContent = atob(ab.dataset.a).split('').reverse().join(''); t.hidden = false; ab.remove(); t.focus(); };
  /* Contact form */
  const cf = $('#contact-form');
  if (cf) cf.onsubmit = async e => {
    e.preventDefault(); const v = i => $(i).value.trim(), err = $('#cf-err'), b = cf.querySelector('button');
    const c = contact(v('#cf-email')); if (!c) { err.textContent = 'Add an email address or mobile number we can reply to.'; $('#cf-email').focus(); return; }
    if (v('#cf-message').length < 5) { err.textContent = 'Add a message.'; $('#cf-message').focus(); return; }
    err.textContent = ''; b.disabled = true; b.textContent = 'Sending';
    try { const r = await post(lead(c, { name: v('#cf-name'), business: v('#cf-business'), question: v('#cf-message'), hp: $('#cf-hp').value })); cf.innerHTML = `<p class="msg" tabindex="-1">Your message has arrived. We replied in ${r.secs} seconds, and a person will answer within one working day.</p>`; cf.firstChild.focus(); }
    catch (z) { b.disabled = false; b.textContent = 'Send message'; err.textContent = FAIL; }
  };
})();
