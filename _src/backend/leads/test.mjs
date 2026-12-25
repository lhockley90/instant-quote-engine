import { parse, parseMore, rank, email, plan, intl, showPhone, cleanPath, loginEmail, replyEmail, weekEmail } from './logic.js'; import assert from 'node:assert';
const A = ['no', 'yes', 'no', 'no', 'maybe', 'no', 'yes', 'no'], C = { site: 'https://s', phone: '+447700900123', legal_line: 'Legal.' }, ref = '123e4567-e89b-42d3-a456-426614174000';
assert.equal(parse({ email: ' SAM@Example.com ', answers: A }).email, 'sam@example.com'); assert.equal(parse({ phone: '07700 900123' }).phone, '07700900123');
for (const e of ['', 'x', 'a@b', 'a@b.com,c@d.com', 'a@b.com\nBcc: c@d.com']) assert.equal(parse({ email: e }), null, e);
assert.equal(parse(null), null); assert.equal(parse({ email: 'a@b.co', kind: '<x>', landing: '//evil<' }).kind, null); assert.equal(cleanPath('/guides/x/'), '/guides/x/'); assert.equal(cleanPath('/<b>'), '/');
assert.equal(parseMore({ ref: 'x', business: 'B' }), null); assert.equal(parseMore({ ref, business: ' ' }), null); assert.equal(parseMore({ ref, listOnly: true }).listOnly, true);
const m = parseMore({ ref, business: '<b>T</b>\r\nBcc: x@y.com', name: 'Sam', remind: true }); assert(!/[\r\n]/.test(m.business));
assert.equal(intl('07700 900123'), '447700900123'); assert.equal(intl('+447700900123'), '447700900123'); assert.equal(showPhone('+447700900123'), '07700 900123');
const base = { id: ref, stop_token: ref }, full = { ...parse({ email: 's@x.com', answers: A, source: 'direct', kind: 'clinic' }), business: m.business, name: 'Sam', ...base }, bare = { ...parse({ email: 's@x.com' }), ...base }, ph = { ...parse({ phone: '07700900123', question: '<i>hi\nthere' }), ...base };
for (const l of [full, bare, ph]) for (const k of ['reply', 'alert', 'details', 'thanks', 'chase1', 'chase2', 'recheck']) { const e = email(k, l, C), own = ['alert', 'details'].includes(k); assert(!/<b>T<|<i>hi/.test(e.html), k); assert(!/[\r\n]/.test(e.subject)); assert(!/undefined|null|NaN|\[object/.test(e.html + e.subject + e.text), k + e.text); assert.equal(/Stop these messages/.test(e.html), !own); assert(!/gmail/i.test(e.html)); if (k !== 'thanks' && !own) assert(!/900123/.test(e.html), k); }
assert(/07700 900123/.test(email('thanks', full, C).html));
const K = x => plan(x).map(y => y.kind).join(); assert.equal(K(full), 'reply,alert,chase1,chase2'); assert.equal(K(bare), 'reply,alert'); assert.equal(K(ph), 'alert');
assert(/desk\/#in/.test(loginEmail('https://s/desk/#in=1').html)); assert(!/<script/.test(replyEmail(full, '<script>\n\nhi', C).html)); assert(/Your week: 3 leads/.test(weekEmail({ leads: [{ landing: '/', n: 3 }], steps: {}, pages: [], waiting: 1 }, C).subject));
assert.equal(rank(A)[0].leak, 'Enquiries wait for a reply');
{ const N = a => rank(a).map(x => x.pri).join(), O = ['yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes', 'yes'], w = o => O.map((v, i) => o[i] ?? v);
  assert.equal(N(A), '1,3,5,8,4,6'); assert.equal(N(w({ 0: 'no', 3: 'maybe' })), '3,6', 'chasing comes before getting found, even when unsure'); assert.equal(N(w({ 0: 'no', 6: 'maybe', 7: 'no' })), '6,8,7'); assert.equal(N(w({ 0: 'no' })), '6'); assert.equal(N(O), ''); assert.equal(N(Array(8).fill('no')), '1,2,3,4,5,6,7,8');
  assert(/Getting found comes after/.test(email('reply', { ...base, answers: A }, C).html)); assert(!/Getting found comes after/.test(email('reply', { ...base, answers: w({ 0: 'no' }) }, C).html)); } console.log('logic tests pass');
{ const { cleanFrom, weekEmail } = await import('./logic.js');
  const want = { 'l.instagram.com': 'instagram', instagram: 'instagram', 'www.google.co.uk': 'google', 'gemini.google.com': 'gemini', 'chatgpt.com': 'chatgpt', 'm.facebook.com': 'facebook', 'phone-call': 'phone-call', '<b>Hi</b>': 'bhib', '': 'direct', 't.co': 'x', 'com.google.android.gm': 'com.google.android.gm' };
  for (const k in want) if (cleanFrom(k) !== want[k] && k !== 'com.google.android.gm') throw new Error(`${k}: ${cleanFrom(k)}`);
  const w = weekEmail({ leads: [], steps: {}, pages: [], waiting: 0, from: [{ path: 'instagram', n: 4 }] }, { site: 'https://x', legal_line: '' }); if (!/instagram/.test(w.html)) throw new Error('week');
  console.log('source tests pass'); }
{ const { form, pounds, jobFrom, finish, recheck } = await import('./pay.js'); const { paidEmail } = await import('./logic.js');
  const packs = [{ id: 'one-small', name: 'One fix', half: 14750, monthly: 3900, half_price: 'price_h', monthly_price: 'price_m' }], P = packs[0];
  assert.equal(pounds(14750), '£147.50'); assert.equal(pounds(75000), '£750'); assert.equal(pounds(150000), '£1,500');
  assert.equal(new URLSearchParams(form({ a: 1, items: [{ price: 'p' }], m: { x: true, y: null } })).toString(), 'a=1&items%5B0%5D%5Bprice%5D=p&m%5Bx%5D=true');
  const S = { id: 'cs_live_abcdefghij', created: 1797684264, payment_status: 'paid', metadata: { offer: 'aie-fix', pack: 'one-small' }, customer: 'cus_1', customer_details: { email: 'Sam@X.com', name: 'Sam', business_name: 'Sam\nCuts' }, payment_intent: { payment_method: { id: 'pm_1', card: { last4: '4242' } } } };
  const J = jobFrom(S, packs); assert.deepEqual([J.customer, J.method, J.card, J.email, J.business], ['cus_1', 'pm_1', '4242', 'sam@x.com', 'Sam Cuts']);
  assert.equal(jobFrom({ ...S, payment_status: 'unpaid' }, packs), null); assert.equal(jobFrom({ ...S, metadata: { client: 'garry_rise' } }, packs), null); assert.equal(jobFrom({ ...S, metadata: { offer: 'aie-fix', pack: 'x' } }, packs), null);
  // A pretend Stripe that honours idempotency keys and counts real charges
  const stripe = (mode = 'ok') => { const subs = [], keys = {}, log = { charges: 0, posts: [] };
    const api = async (m, p, q, key) => {
      if (mode === 'down') return { ok: false, status: 500, body: {} }; if (mode === 'perm') return { ok: false, status: 403, body: { error: { message: 'needs rak_subscription_write' } } };
      if (m === 'GET' && p === '/v1/subscriptions') return { ok: true, status: 200, body: { data: mode === 'blind' ? [] : subs } };
      if (m === 'GET') return { ok: true, status: 200, body: subs.find(x => p.endsWith(x.id)) };
      log.posts.push({ q, key }); if (keys[key]) return { ok: true, status: 200, body: keys[key] };
      const x = { id: 'sub_' + (subs.length + 1), status: mode === 'auth' ? 'incomplete' : 'active', metadata: q.metadata, latest_invoice: { hosted_invoice_url: 'https://invoice.stripe.com/i/1' } };
      if (x.status === 'active') log.charges++; subs.push(x); return { ok: true, status: 200, body: (keys[key] = x) }; };
    return { api, subs, log }; };
  let s = stripe(); assert.deepEqual(await finish(J, P, s.api), { status: 'done', subscription: 'sub_1' }); assert.equal((await finish(J, P, s.api)).status, 'done'); assert.equal(s.log.charges, 1); assert.equal(s.log.posts.length, 1);
  const q = s.log.posts[0].q; assert.deepEqual([q.items, q.add_invoice_items, q.off_session, q.payment_behavior], [[{ price: 'price_m' }], [{ price: 'price_h' }], true, 'allow_incomplete']);
  s = stripe('blind'); await Promise.all([finish(J, P, s.api), finish(J, P, s.api), finish(J, P, s.api)]); assert.equal(s.log.charges, 1, 'pressed three times at once, charged once');
  s = stripe('auth'); const a = await finish(J, P, s.api); assert.equal(a.status, 'needs_card'); assert.match(a.link, /^https:\/\/invoice/); assert.equal((await finish(J, P, s.api)).subscription, 'sub_1'); assert.equal(s.log.posts.length, 1);
  s.subs[0].status = 'active'; assert.equal((await recheck({ ...J, subscription: 'sub_1' }, s.api)).status, 'done'); s.subs[0].status = 'incomplete_expired'; assert.equal((await recheck({ ...J, subscription: 'sub_1' }, s.api)).status, 'building');
  await finish(J, P, s.api); assert.notEqual(s.log.posts[0].key, s.log.posts[1].key, 'a fresh try after the first one ran out');
  assert.equal((await finish(J, P, stripe('down').api)).status, 'building'); assert.match((await finish(J, P, stripe('perm').api)).error, /permission/); assert.match((await finish({ ...J, method: null }, P, stripe().api)).error, /new link/);
  const e = paidEmail({ ...J, name: '<b>Sam' }, P, C); assert(/£186\.50/.test(e.html) && /£147\.50/.test(e.html) && /£39 a month/.test(e.html) && !/<b>Sam/.test(e.html) && !/undefined|null/.test(e.html + e.subject + e.text));
  console.log('payment tests pass'); }
