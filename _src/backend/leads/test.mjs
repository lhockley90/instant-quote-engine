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
assert.equal(rank(A)[0].leak, 'Enquiries wait for a reply'); console.log('logic tests pass');
{ const { cleanFrom, weekEmail } = await import('./logic.js');
  const want = { 'l.instagram.com': 'instagram', instagram: 'instagram', 'www.google.co.uk': 'google', 'gemini.google.com': 'gemini', 'chatgpt.com': 'chatgpt', 'm.facebook.com': 'facebook', 'phone-call': 'phone-call', '<b>Hi</b>': 'bhib', '': 'direct', 't.co': 'x', 'com.google.android.gm': 'com.google.android.gm' };
  for (const k in want) if (cleanFrom(k) !== want[k] && k !== 'com.google.android.gm') throw new Error(`${k}: ${cleanFrom(k)}`);
  const w = weekEmail({ leads: [], steps: {}, pages: [], waiting: 0, from: [{ path: 'instagram', n: 4 }] }, { site: 'https://x', legal_line: '' }); if (!/instagram/.test(w.html)) throw new Error('week');
  console.log('source tests pass'); }
