// Pure logic, so it can be tested without sending anything.
import { pounds } from './pay.js';
export const LEAKS = [
  ["People nearby can't find you", 'your Google profile, search pages and the details AI tools look for', 6],
  ['No way to enquire out of hours', 'an enquiry form, instant price guide or chat that never closes', 2],
  ['Enquiries wait for a reply', 'an automatic reply in seconds, in your own words', 1],
  ['Quiet customers never get chased', 'polite follow-ups that stop when they answer', 3],
  ["Customers can't book or pay on the spot", 'online booking, deposits and payments', 4],
  ['Past customers never hear from you', 'reminders, offers and loyalty', 5],
  ["Customers aren't asked for reviews", 'an automatic review request every time', 7],
  ["You can't see what you're losing", 'a simple report of where people come from and where they stop', 8]];
export const KINDS = { clinic: 'Clinic or dentist', salon: 'Salon or beauty', tattoo: 'Tattoo or piercing', trade: 'Trade or home service', venue: 'Venue or restaurant', firm: 'Professional firm', shop: 'Shop or online store', other: 'Other' };
export const STEPS = ['view', 'kind', 'finish', 'contact', 'details', 'chat', 'from'];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const cleanPath = v => (/^\/[a-z0-9\/-]{0,100}$/.test(String(v)) ? String(v) : '/');
// Where a visitor came from, tidied so instagram.com, l.instagram.com and utm_source=instagram count as one.
const PLACES = [['email', /android\.gm$|(^|\.)mail\.|outlook\./], ['google', /(^|\.)google\./], ['bing', /(^|\.)bing\.com$/], ['duckduckgo', /duckduckgo/], ['chatgpt', /chatgpt|openai/], ['perplexity', /perplexity/], ['gemini', /gemini\.google/], ['claude', /(^|\.)claude\.ai$/], ['instagram', /instagram/], ['facebook', /facebook|^fb\./], ['tiktok', /tiktok/], ['linkedin', /linkedin|^lnkd\.in$/], ['youtube', /youtube|^youtu\.be$/], ['x', /^(t\.co|x\.com|twitter\.com)$/], ['whatsapp', /whatsapp/], ['snapchat', /snapchat/], ['reddit', /reddit/]];
export const cleanFrom = v => { const s = String(v ?? '').toLowerCase().replace(/[^a-z0-9.-]/g, '').replace(/^www\./, '').slice(0, 40); if (/gemini\.google/.test(s)) return 'gemini'; return (PLACES.find(p => p[1].test(s)) || [s || 'direct'])[0]; };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export const isId = v => UUID.test(String(v));
const mail = v => { const raw = String(v ?? ''), e = clean(raw, 200).toLowerCase(); return /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/.test(e) && !/[\r\n]/.test(raw.trim()) ? e : null; };
export function parse(b) {
  const email = mail(b?.email), ph = clean(b?.phone, 24).replace(/[^\d+]/g, ''), phone = /^\+?\d{9,15}$/.test(ph) ? ph : null;
  if (!email && !phone) return null;
  return { email, phone, name: clean(b?.name, 80) || null, business: clean(b?.business, 120) || null, site: clean(b?.site, 200) || null, kind: KINDS[b?.kind] ? b.kind : null,
    question: String(b?.question ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, 2000) || null, landing: cleanPath(b?.landing), source: clean(b?.source, 300) || null,
    answers: Array.from({ length: 8 }, (_, i) => (['yes', 'no', 'maybe'].includes(b?.answers?.[i]) ? b.answers[i] : null)) };
}
export function parseMore(b) {
  if (!isId(b?.ref)) return null;
  if (b.listOnly === true) return { ref: b.ref, listOnly: true };
  const business = clean(b.business, 120); if (!business) return null;
  const x = parse({ email: b.email, phone: b.phone });
  return { ref: b.ref, business, name: clean(b.name, 80) || null, site: clean(b.site, 200) || null, remind: b.remind === true, email: x?.email ?? null, phone: x?.phone ?? null };
}
// New visitors come after every leak that loses the customers a business already has, even one they're only unsure about. home.js does the same.
const FOUND = 6;
export const holesFirst = L => { const i = L.findIndex(x => x.pri === FOUND), j = L.reduce((n, x, k) => (x.pri < FOUND ? k : n), -1); if (i > -1 && j > i) L.splice(j, 0, L.splice(i, 1)[0]); return L; };
export const rank = a => holesFirst(LEAKS.map((l, i) => ({ leak: l[0], fix: l[1], pri: l[2], s: (a || [])[i] })).filter(x => x.s === 'no' || x.s === 'maybe').sort((x, y) => (x.s === 'no' ? 0 : 1) - (y.s === 'no' ? 0 : 1) || x.pri - y.pri));
export const intl = p => { const d = String(p || '').replace(/[^\d+]/g, ''); return d.startsWith('+') ? d.slice(1) : d.startsWith('00') ? d.slice(2) : d.startsWith('0') ? '44' + d.slice(1) : d; };
export const showPhone = p => String(p || '').replace(/^\+44(\d{4})(\d{6})$/, '0$1 $2');
const low = t => t.charAt(0).toLowerCase() + t.slice(1), subj = s => s.replace(/[\r\n]+/g, ' ').slice(0, 150);
const shell = (body, foot) => `<!doctype html><html lang="en-GB"><body style="margin:0;background:#eef5f6"><div style="max-width:600px;margin:0 auto;padding:24px 16px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#04161d"><div style="background:#07202a;color:#ecf7f7;padding:16px 22px;border-radius:10px 10px 0 0;font-size:18px;font-weight:bold">AiEngineered</div><div style="background:#fff;padding:22px;border-radius:0 0 10px 10px">${body}</div><p style="font-size:13px;line-height:1.5;color:#56747b;padding:0 22px">${foot}</p></div></body></html>`;
const btn = (href, t) => `<p><a href="${esc(href)}" style="display:inline-block;background:#07202a;color:#fff;text-decoration:none;font-weight:bold;padding:12px 18px;border-radius:6px">${t}</a></p>`;
const text = h => h.replace(/<\/(p|li|h\d|ol|ul|div)>|<br>/g, '\n').replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g, '$2 ($1)').replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
// c: {site, phone, legal_line}. Links that stop messages go to a page that asks first, because email scanners open links by themselves.
export function email(kind, l, c) {
  const L = rank(l.answers), t = L[0], n = l.name ? esc(l.name) : '', hi = n ? `Hi ${n}` : 'Hi', b = l.business ? esc(l.business) : 'your business', who = l.business || l.name || l.email || l.phone;
  const stop = `${c.site}/stop/#${l.stop_token}`, desk = `${c.site}/desk/#lead=${l.id}`;
  const foot = `${esc(c.legal_line)} <a href="${stop}" style="color:#56747b">Stop these messages</a>.`;
  const out = (subject, body, owner) => { const html = shell(body, owner ? 'Only you get this email.' : foot); return { subject: subj(subject), html, text: text(body) + '\n\n' + (owner ? '' : text(foot)) }; };
  if (kind === 'alert' || kind === 'details') return out(kind === 'alert' ? (l.question ? `Question from ${who}` : `New lead: ${who}`) : `Wants a fixed price: ${who}`,
    `<p><b>${kind === 'details' ? 'They finished the form and want a fixed price.' : l.email ? 'They got an instant reply from hello@.' : 'Mobile number only, so they need a message from you.'}</b></p>
<p>Name: ${n || 'not given'}<br>Business: ${l.business ? b : 'not given'}<br>Type: ${esc(KINDS[l.kind]) || 'not given'}<br>Email: ${esc(l.email) || 'not given'}<br>Mobile: ${esc(l.phone) || 'not given'}<br>Website: ${esc(l.site) || 'not given'}<br>First page they saw: ${esc(l.landing)}<br>Came from: ${esc(l.source) || 'direct'}</p>
${l.question ? `<p>They asked:</p><p style="background:#eef5f6;padding:12px 14px;border-radius:6px">${esc(l.question).replace(/\n/g, '<br>')}</p>` : ''}${L.length ? `<p>Leaks, biggest first:</p><ol>${L.map(x => `<li>${x.leak}${x.s === 'maybe' ? ' (not sure)' : ''}</li>`).join('')}</ol>` : '<p>No leaks ticked, or check not finished.</p>'}
${btn(desk, l.email ? 'Reply as hello@' : 'Open this lead')}${l.phone ? `<p><a href="https://wa.me/${intl(l.phone)}">WhatsApp them</a>, or call <a href="tel:+${intl(l.phone)}">${esc(l.phone)}</a>. They'll see your number.</p>` : ''}
<p>Use the button, not your email app's reply. A reply to this email only comes back to you. They've been told a person will answer within one working day.</p>`, true);
  if (kind === 'reply') return out(l.question ? 'We got your message' : L.length ? 'Your leak list' : 'Your leak check',
    `<p>${hi}, thanks for ${l.question ? 'getting in touch' : `checking ${b}`}.</p>${l.question ? '<p>A person will answer within one working day. You can add anything you\'ve forgotten by replying to this email.</p>' : L.length ? `<p>You have ${L.length} possible leak${L.length > 1 ? 's' : ''}. Start with this one:</p><p style="background:#ff7561;color:#2a0703;padding:14px 16px;border-radius:6px"><b>${t.leak}</b><br>The fix: ${t.fix}.</p>${L.length > 1 ? `<p>The rest, in the order we'd fix them:</p><ol start="2">${L.slice(1).map(x => `<li><b>${x.leak}.</b> The fix: ${x.fix}.</li>`).join('')}</ol>` : ''}${L.some(x => x.pri === FOUND) && L.some(x => x.pri < FOUND) ? '<p>Getting found comes after the leaks that lose customers you already have. Otherwise new people slip away too.</p>' : ''}<p>Want a fixed price? One fix starts at £295, then £39 a month. <a href="${c.site}/pricing/">See what's included</a>, then reply with your business name and website or social media page. If you know them, add roughly how many enquiries you get a month and what a typical customer is worth. A person will look at it within one working day.</p>` : `<p>Reply with your business name and website or social media page, and we'll run the check for you.</p>`}<p>This message was sent automatically. A person reads your replies.</p>`);
  if (kind === 'thanks') return out(`We're checking ${l.business || 'your business'}`, `<p>${hi}, thanks. We have what we need to check ${b}.</p><p>A person will look at how customers find you, reach you and what happens next, then send you a fixed price in writing within one working day. Nothing starts until you agree it.</p>${c.phone ? `<p>If you'd rather talk, call or WhatsApp <a href="https://wa.me/${intl(c.phone)}">${esc(showPhone(c.phone))}</a>.</p>` : ''}<p>You can reply to this email with anything else we should know.</p>`);
  if (kind === 'chase1') return out('Did your leak list make sense?', `<p>${hi}, just checking you saw the list for ${b}.</p>${t ? `<p>If you only fix one thing, make it this: ${low(t.leak)}.</p>` : ''}<p>One fix starts at £295, then £39 a month, and <a href="${c.site}/pricing/">this is what you get</a>. Want your exact price? Reply with your business name and we'll send one within one working day.</p>`);
  if (kind === 'chase2') return out('Last one from us', `<p>${hi}, we won't keep messaging. Your leak list still stands, and you can reply to this whenever you're ready.</p>`);
  return out('Time to check for leaks again', `<p>${hi}, you asked us to remind you to check ${b} again after 30 days.</p><p>It's the same eight questions.</p>${btn(c.site + '/', 'Check again')}`);
}
// Goes to the customer when the second half has been taken, so nobody is surprised by their bank statement.
export function paidEmail(j, p, c) {
  const body = `<p>Hi${j.name ? ' ' + esc(j.name.split(' ')[0]) : ''}, thanks for telling us you're happy. Here's what we've taken from your card${j.card ? ` ending ${esc(j.card)}` : ''} today:</p><ul><li>The second half of your setup: ${pounds(p.half)}</li><li>Your first month: ${pounds(p.monthly)}</li></ul><p><b>Total: ${pounds(p.half + p.monthly)}</b></p><p>From now on it's ${pounds(p.monthly)} a month on the same date. That covers hosting, small changes, repairs, a short monthly report and help. To stop, reply to this email and give 30 days' notice.</p>`, foot = esc(c.legal_line);
  return { subject: `Paid in full, and your monthly plan has started`, html: shell(body, foot), text: text(body) + '\n\n' + text(foot) };
}
// A mobile number gets no automatic messages: the alert tells the owner to write to them.
export function plan(d, now = Date.now()) {
  const at = n => new Date(now + n * 864e5), follow = d.email && !d.question && rank(d.answers).length;
  return [...(d.email ? [['reply', at(0)]] : []), ['alert', at(0)], ...(follow ? [['chase1', at(2)], ['chase2', at(5)]] : [])].map(([kind, due_at]) => ({ kind, due_at }));
}
export const loginEmail = link => ({ subject: 'Your AiEngineered desk link', html: shell(`<p>Open this within 15 minutes to see your leads.</p>${btn(link, 'Open my desk')}<p>If you didn't ask for it, ignore this email. Nobody else gets the link.</p>`, 'Only you get this email.'), text: `Open this within 15 minutes to see your leads:\n${link}` });
export const replyEmail = (l, body, c) => { const p = esc(body).split(/\n{2,}/).map(x => `<p>${x.replace(/\n/g, '<br>')}</p>`).join(''); return { subject: subj(l.question ? 'Your question to AiEngineered' : `Your leak check${l.business ? ' for ' + l.business : ''}`), html: shell(p, esc(c.legal_line)), text: body + '\n\n' + c.legal_line }; };
export function weekEmail(r, c) {
  const row = (a, n) => `<li>${esc(a)}: ${n}</li>`, total = r.leads.reduce((s, x) => s + x.n, 0);
  return { subject: `Your week: ${total} ${total === 1 ? 'lead' : 'leads'}`, html: shell(`<p>The last seven days on aiengineered.co.uk.</p><p><b>How far people got</b></p><ul>${['view', 'kind', 'finish', 'contact', 'details', 'chat'].map(s => row({ view: 'Pages opened', kind: 'Started the check', finish: 'Finished the check', contact: 'Left an email or mobile', details: 'Asked for a fixed price', chat: 'Left details in the chat' }[s], r.steps[s] || 0)).join('')}</ul><p><b>Where visitors came from</b></p>${(r.from || []).length ? `<ul>${r.from.map(x => row(x.path, x.n)).join('')}</ul>` : '<p>No visitors counted yet.</p>'}<p><b>Pages that brought leads</b></p>${r.leads.length ? `<ul>${r.leads.map(x => row(x.landing, x.n)).join('')}</ul>` : '<p>None this week.</p>'}<p><b>Most opened pages</b></p>${r.pages.length ? `<ul>${r.pages.map(x => row(x.path, x.n)).join('')}</ul>` : '<p>None this week.</p>'}${r.waiting ? `<p>${r.waiting} ${r.waiting === 1 ? 'lead is' : 'leads are'} still marked new.</p>` : ''}${btn(c.site + '/desk/', 'Open my desk')}`, 'Only you get this email.'), text: `${total} leads in the last seven days.` };
}
