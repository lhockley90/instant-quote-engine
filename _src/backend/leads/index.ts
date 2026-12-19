// AiEngineered lead desk. Nothing private lives in this code: addresses, the phone number and keys are in the database or in function secrets.
import postgres from 'npm:postgres@3.4.5';
import { parse, parseMore, email, plan, rank, isId, cleanPath, cleanFrom, loginEmail, replyEmail, weekEmail, paidEmail, intl, showPhone, KINDS, STEPS } from './logic.js';
import { form, jobFrom, finish, recheck, isSession } from './pay.js';
const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 4 });
const s = sql('aiengineered');
let cfg: any = null, cfgAt = 0;
async function conf() {
  if (!cfg || Date.now() - cfgAt > 60000) { cfg = Object.fromEntries((await sql`select key, value from ${s}.config`).map((r: any) => [r.key, r.value])); cfgAt = Date.now(); }
  return cfg;
}
const hex = async (t: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const token = () => [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('');
const origin = (o: string | null, c: any) => o && (o === c.site || o === c.site.replace('://', '://www.') || o === 'https://websites.aiengineered.co.uk' || /^https:\/\/aiengineered-[a-z0-9-]+-hone9\.vercel\.app$/.test(o)) ? o : c.site;

// The secret's name may be in any mix of capitals. Pasted keys often pick up a space, a line break or quote marks.
const rawKey = () => Object.entries(Deno.env.toObject()).find(([n]) => /^resend_api_key$/i.test(n.trim()))?.[1] ?? '';
const resendKey = () => rawKey().replace(/[\s"'`]+/g, '');
async function mail(to: string, m: any, c: any, key?: string, stop?: string) {
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${resendKey()}`, 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify({ from: c.mail_from, to, reply_to: c.reply_to, ...m, ...(stop ? { headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}) }) });
  return r.ok ? null : `${r.status} ${(await r.text()).slice(0, 200)}`;
}
async function send(l: any, kind: string, self: string) {
  const c = await conf(), owner = kind === 'alert' || kind === 'details';
  let error: string | null;
  try { error = await mail(owner ? c.owner_email : l.email, email(kind, l, { site: c.site, phone: c.owner_phone, legal_line: c.legal_line }), c, `${l.id}-${kind}`, owner ? undefined : `${self}?stop=${l.stop_token}`); }
  catch (e) { error = String(e).slice(0, 200); }
  await sql`update ${s}.messages set sent_at=${error ? null : new Date()}, error=${error}, tries=tries+1 where lead_id=${l.id} and kind=${kind}`;
  return !error;
}
// Phone alert. It goes through a public service, so it never carries names, numbers or addresses.
async function push(l: any, done: boolean) {
  const c = await conf(); if (!c.ntfy_topic) return;
  const n = rank(l.answers).length, what = [KINDS[l.kind], n ? `${n} possible leak${n > 1 ? 's' : ''}` : '', l.email ? '' : 'mobile number only'].filter(Boolean).join(', ');
  try { await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: c.ntfy_topic, title: done ? 'Wants a fixed price' : l.question ? 'New question' : 'New lead', message: (what ? what.charAt(0).toUpperCase() + what.slice(1) + '. ' : '') + 'Tap to open your desk.', priority: done ? 5 : 4, tags: [done ? 'moneybag' : 'droplet'], click: `${c.site}/desk/` }) }); } catch { /* the email alert still goes */ }
}

async function ping(title: string, message: string, tag: string) {
  const c = await conf(); if (!c.ntfy_topic) return;
  try { await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: c.ntfy_topic, title, message, priority: 5, tags: [tag], click: `${c.site}/desk/#pay` }) }); } catch { /* the desk still shows it */ }
}

// Stripe. The key is a function secret, in any mix of capitals, and only a live key counts.
const rawStripe = () => Object.entries(Deno.env.toObject()).find(([n]) => /^stripe(_secret|_api|_restricted|_live)*_?key$/i.test(n.trim()))?.[1] ?? '';
const stripeKey = () => rawStripe().replace(/[\s"'`]+/g, '');
const payReady = () => /^(rk|sk)_live_[A-Za-z0-9_]{20,}$/.test(stripeKey());
async function stripe(method: string, path: string, params: any = {}, key?: string) {
  const q = new URLSearchParams(form(params)).toString(), get = method === 'GET';
  const r = await fetch(`https://api.stripe.com${path}${get && q ? '?' + q : ''}`, { method, signal: AbortSignal.timeout(25000),
    headers: { Authorization: `Bearer ${stripeKey()}`, ...(get ? {} : { 'Content-Type': 'application/x-www-form-urlencoded' }), ...(key ? { 'Idempotency-Key': key } : {}) }, ...(get ? {} : { body: q }) });
  return { ok: r.ok, status: r.status, body: await r.json().catch(() => ({})) };
}
const packsOf = (c: any) => { try { return JSON.parse(c.packs || '[]'); } catch { return []; } };
async function settle(j: any, x: any, c: any) {
  const p = packsOf(c).find((k: any) => k.id === j.pack);
  const [was] = await sql`update ${s}.jobs set status=${x.status}, subscription=${x.subscription ?? j.subscription ?? null}, link=${x.link ?? null}, error=${x.error ?? null}, done_at=${x.status === 'done' ? new Date() : null}
    where session=${j.session} and status<>'done' returning session`;
  if (!was || x.status !== 'done') return;
  if (j.email && p) { const error = await mail(j.email, paidEmail(j, p, c), c, `${j.session}-paid`); if (error) console.error('paid email', error); }
  await ping('Paid in full', 'The second half has been taken and the monthly plan has started.', 'white_check_mark');
}
// Looks for first halves paid since last time, and for customers who've now approved a payment their bank stopped.
async function syncJobs(c: any) {
  const r = await stripe('GET', '/v1/checkout/sessions', { limit: 100, status: 'complete', expand: ['data.payment_intent.payment_method'] });
  if (!r.ok) return `${r.status} ${String(r.body?.error?.message ?? '').slice(0, 200)}`;
  let fresh = 0;
  for (const x of r.body.data) {
    const j: any = jobFrom(x, packsOf(c)); if (!j) continue;
    const [added] = await sql`insert into ${s}.jobs ${sql(j)} on conflict(session) do nothing returning session`;
    if (added) { fresh++; if (j.email) await sql`update ${s}.leads set status='won', last_contact=now() where email=${j.email} and status<>'won'`; }
  }
  if (fresh) await ping('First half paid', fresh > 1 ? `${fresh} customers have paid. Open your desk.` : 'A customer has paid the first half. Open your desk.', 'moneybag');
  for (const j of await sql`select * from ${s}.jobs where status='needs_card' and subscription is not null limit 20`) { const x = await recheck(j, stripe); if (x && x.status !== 'needs_card') await settle(j, x, c); }
  return null;
}

// Says whether the Stripe key works, without returning any of it. The last test names a customer that doesn't exist, so it can't charge anyone:
// a key with permission gets "no such customer" (400 or 404), and a key without it gets 403.
async function stripeCheck() {
  if (!rawStripe()) return { saved: false }; if (!payReady()) return { saved: true, live: false, starts: stripeKey().slice(0, 8) };
  const a = await stripe('GET', '/v1/checkout/sessions', { limit: 1, expand: ['data.payment_intent.payment_method'] }), b = await stripe('GET', '/v1/subscriptions', { limit: 1, expand: ['data.latest_invoice'] });
  const w = await stripe('POST', '/v1/subscriptions', { customer: 'cus_permission_check', items: [{ price: 'price_permission_check' }] });
  const say = (r: any) => (r.ok ? 'ok' : `${r.status} ${String(r.body?.error?.message ?? '').replace(/(rk|sk)_live_\S+/g, 'key').slice(0, 220)}`);
  // Reading a sale needs each of these as well, and Stripe only complains once there's a real one to read.
  const more: any = {}; for (const k of ['payment_intents', 'customers', 'invoices', 'products']) more[k] = say(await stripe('GET', `/v1/${k}`, { limit: 1 }));
  const m = await stripe('GET', '/v1/payment_methods/pm_permission_check'); more.payment_methods = [400, 404].includes(m.status) ? 'ok' : say(m);
  more.prices = 'ok'; for (const p of packsOf(await conf())) for (const [id, n, every] of [[p.half_price, p.half, null], [p.monthly_price, p.monthly, 'month']]) {
    const r = await stripe('GET', `/v1/prices/${id}`); if (!r.ok) more.prices = say(r); else if (r.body.unit_amount !== n || r.body.currency !== 'gbp' || !r.body.active || (r.body.recurring?.interval ?? null) !== every) more.prices = `${p.id} doesn't match Stripe`;
  }
  return { saved: true, live: true, sessions: say(a), subscriptions: say(b), charge: [400, 404].includes(w.status) ? 'ok' : say(w), ...more };
}

async function desk(b: any, c: any, reply: (o: any, st?: number) => Response) {
  if (b.desk === 'login') {
    const [{ n }] = await sql`select count(*)::int n from ${s}.sessions where kind='link' and created_at>now()-interval '1 hour'`;
    if (n >= 5) return reply({ ok: false, why: 'Too many links asked for. Try again in an hour.' }, 429);
    const t = token(); await sql`insert into ${s}.sessions(hash,kind,expires_at) values(${await hex(t)},'link',now()+interval '15 minutes')`;
    const error = await mail(c.owner_email, loginEmail(`${c.site}/desk/#in=${t}`), c);
    return reply(error ? { ok: false, why: 'The email could not be sent.' } : { ok: true }, error ? 502 : 200);
  }
  if (b.desk === 'enter') {
    const [x] = await sql`delete from ${s}.sessions where hash=${await hex(String(b.t ?? ''))} and kind='link' and expires_at>now() returning hash`;
    if (!x) return reply({ ok: false, why: 'That link has been used or has run out. Ask for a new one.' }, 401);
    const t = token(); await sql`insert into ${s}.sessions(hash,kind,expires_at) values(${await hex(t)},'session',now()+interval '60 days')`;
    return reply({ ok: true, s: t });
  }
  const [ok] = await sql`select 1 from ${s}.sessions where hash=${await hex(String(b.s ?? ''))} and kind='session' and expires_at>now()`;
  if (!ok) return reply({ ok: false, why: 'signin' }, 401);
  if (b.desk === 'list') {
    const leads = await sql`select l.id,l.created_at,l.email,l.phone,l.name,l.business,l.site,l.kind,l.answers,l.question,l.landing,l.source,l.completed,l.status,l.stopped,
      coalesce((select json_agg(json_build_object('at',r.created_at,'body',r.body) order by r.id) from ${s}.replies r where r.lead_id=l.id),'[]') replies,
      coalesce((select json_agg(json_build_object('kind',m.kind,'due',m.due_at,'sent',m.sent_at,'error',m.error) order by m.due_at) from ${s}.messages m where m.lead_id=l.id),'[]') messages
      from ${s}.leads l order by l.created_at desc limit 300`;
    const steps = await sql`select step, sum(n)::int n from ${s}.steps where day>current_date-30 group by 1`;
    const pages = await sql`select path, sum(n)::int n from ${s}.steps where day>current_date-30 and step='view' group by 1 order by 2 desc limit 12`;
    const from = await sql`select path, sum(n)::int n from ${s}.steps where day>current_date-30 and step='from' group by 1 order by 2 desc limit 12`;
    let payError: string | null = null; if (payReady()) { try { payError = await syncJobs(c); } catch (e) { payError = String(e).slice(0, 200); } }
    const jobs = await sql`select session,pack,paid_at,email,phone,name,business,card,customer,status,link,error,done_at from ${s}.jobs where status<>'dropped' order by status='done', paid_at desc limit 200`;
    return reply({ ok: true, leads, steps, pages, from, pay: { ready: payReady(), error: payError, jobs, packs: packsOf(c).map((p: any) => ({ id: p.id, size: p.size, name: p.name, half: p.half, monthly: p.monthly, url: p.url })) } });
  }
  if (b.desk === 'finish') {
    if (!isSession(b.id)) return reply({ ok: false }, 400);
    if (!payReady()) return reply({ ok: false, why: 'Add your Stripe key first.' }, 400);
    // Only one press gets through at a time. One that never came back can be tried again after two minutes, and Stripe still won't charge twice.
    const [j] = await sql`update ${s}.jobs set status='charging', charging_at=now() where session=${b.id} and (status in('building','needs_card') or (status='charging' and charging_at<now()-interval '2 minutes')) returning *`;
    if (!j) return reply({ ok: false, why: 'That payment is already going through. Refresh in a minute.' }, 409);
    const p = packsOf(c).find((k: any) => k.id === j.pack); let x: any;
    try { x = p ? await finish(j, p, stripe) : { status: 'building', error: 'This price is no longer set up.' }; }
    catch { x = { status: 'building', error: 'We lost touch with Stripe. Press the button again. It checks first, so it can\u2019t charge twice.' }; }
    await settle(j, x, c);
    return reply({ ok: true, status: x.status, error: x.error ?? null });
  }
  if (b.desk === 'drop') { if (!isSession(b.id)) return reply({ ok: false }, 400); await sql`update ${s}.jobs set status='dropped' where session=${b.id} and status='building'`; return reply({ ok: true }); }
  if (!isId(b.id)) return reply({ ok: false }, 400);
  if (b.desk === 'status' && ['new', 'talking', 'quoted', 'won', 'lost'].includes(b.status)) { await sql`update ${s}.leads set status=${b.status}, last_contact=now() where id=${b.id}`; return reply({ ok: true }); }
  if (b.desk === 'stop') { await sql`update ${s}.leads set stopped=true where id=${b.id}`; return reply({ ok: true }); }
  if (b.desk === 'delete') { await sql`delete from ${s}.leads where id=${b.id}`; return reply({ ok: true }); }
  if (b.desk === 'reply') {
    const body = String(b.body ?? '').replace(/\r/g, '').trim().slice(0, 5000), [l] = await sql`select * from ${s}.leads where id=${b.id}`;
    if (!l?.email || !body) return reply({ ok: false, why: 'Nothing to send.' }, 400);
    const error = await mail(l.email, replyEmail(l, body, c), c); if (error) return reply({ ok: false, why: 'It did not send. Try again in a minute.' }, 502);
    await sql`insert into ${s}.replies(lead_id,body) values(${l.id},${body})`;
    await sql`update ${s}.leads set status=case when status='new' then 'talking' else status end, last_contact=now() where id=${l.id}`;
    return reply({ ok: true });
  }
  return reply({ ok: false }, 400);
}

Deno.serve(async (req: Request) => {
  const u = new URL(req.url), c = await conf(), self = `${Deno.env.get('SUPABASE_URL')}/functions/v1/leads`;
  const h = { 'Access-Control-Allow-Origin': origin(req.headers.get('origin'), c), 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST', 'Cache-Control': 'no-store', Vary: 'Origin' };
  const reply = (o: any, status = 200) => Response.json(o, { status, headers: h });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return new Response('Not found', { status: 404, headers: h });
  try {
    const stop = u.searchParams.get('stop'), step = u.searchParams.get('step'), run = u.searchParams.get('run');
    if (stop) { if (!isId(stop)) return reply({ ok: false }, 400); await sql`update ${s}.leads set stopped=true where stop_token=${stop}`; return reply({ ok: true }); }
    if (step) {
      if (STEPS.includes(step)) await sql`insert into ${s}.steps(step,path,n) select ${step},${step === 'from' ? cleanFrom(u.searchParams.get('path')) : cleanPath(u.searchParams.get('path'))},1 where (select count(*) from ${s}.steps where day=current_date)<800 on conflict(day,step,path) do update set n=${s}.steps.n+1`;
      return new Response(null, { status: 204, headers: h });
    }
    if (run) {
      if (!c.cron_key || req.headers.get('x-cron-key') !== c.cron_key) return reply({ ok: false }, 401);
      if (run === 'check') {
        // Says whether the key arrived and looks like one. Never returns any of it.
        const raw = rawKey(), k = resendKey();
        return reply({ saved: !!raw, looksRight: /^re_[A-Za-z0-9_]{20,}$/.test(k), length: k.length, tidied: raw !== k, stripe: await stripeCheck(), names: Object.keys(Deno.env.toObject()).filter(n => !/^(SUPABASE_|SB_|DENO_|PATH|HOME|HOSTNAME|PORT|TMP|LANG|PWD|USER|NO_|HTTP|LD_)/.test(n)) });
      }
      if (run === 'week') {
        const leads = await sql`select landing, count(*)::int n from ${s}.leads where created_at>now()-interval '7 days' group by 1 order by 2 desc`;
        const steps = Object.fromEntries((await sql`select step, sum(n)::int n from ${s}.steps where day>current_date-7 group by 1`).map((r: any) => [r.step, r.n]));
        const pages = await sql`select path, sum(n)::int n from ${s}.steps where day>current_date-7 and step='view' group by 1 order by 2 desc limit 10`;
        const from = await sql`select path, sum(n)::int n from ${s}.steps where day>current_date-7 and step='from' group by 1 order by 2 desc limit 10`;
        const [{ waiting }] = await sql`select count(*)::int waiting from ${s}.leads where status='new'`;
        return reply({ error: await mail(c.owner_email, weekEmail({ leads, steps, pages, from, waiting }, c), c) });
      }
      await sql`delete from ${s}.leads where last_contact<now()-interval '12 months' and status<>'won'`;
      await sql`delete from ${s}.sessions where expires_at<now()-interval '1 day'`;
      const due = await sql`select l.*, m.kind as mkind from ${s}.messages m join ${s}.leads l on l.id=m.lead_id
        where m.sent_at is null and m.tries<12 and m.due_at<=now()-interval '1 minute' and m.due_at>now()-interval '3 days'
        and (not l.stopped or m.kind in('alert','details')) and (m.kind not like 'chase%' or l.status='new') order by m.due_at limit 40`;
      if (payReady()) { try { const e = await syncJobs(c); if (e) console.error('stripe', e); } catch (e) { console.error('stripe', e); } }
      let n = 0; for (const l of due) if (await send(l, l.mkind, self)) n++;
      return reply({ due: due.length, sent: n });
    }
    const b = await req.json().catch(() => null);
    if (b?.desk) return await desk(b, c, reply);
    if (b?.hp) return reply({ ok: true, ref: '' });
    if (b?.ref) {
      const m: any = parseMore(b); if (!m) return reply({ ok: false }, 400);
      const [l] = m.listOnly ? await sql`update ${s}.leads set stopped=true where id=${m.ref} and created_at>now()-interval '1 day' returning *`
        : await sql`update ${s}.leads set business=${m.business}, name=coalesce(${m.name}::text,name), site=coalesce(${m.site}::text,site), email=coalesce(email,${m.email}::text), phone=coalesce(phone,${m.phone}::text), remind=${m.remind}, completed=true, last_contact=now() where id=${m.ref} and created_at>now()-interval '1 day' returning *`;
      if (!l) return reply({ ok: false }, 404);
      if (m.listOnly) return reply({ ok: true, ref: l.id });
      const add: any[] = [{ lead_id: l.id, kind: 'details', due_at: new Date() }];
      if (l.email) add.push({ lead_id: l.id, kind: 'thanks', due_at: new Date() });
      if (m.remind && l.email) add.push({ lead_id: l.id, kind: 'recheck', due_at: new Date(Date.now() + 30 * 864e5) });
      const fresh = (await sql`insert into ${s}.messages ${sql(add)} on conflict do nothing returning kind`).map((x: any) => x.kind);
      (globalThis as any).EdgeRuntime?.waitUntil?.(Promise.all([...fresh.filter((k: string) => k !== 'recheck').map((k: string) => send(l, k, self)), ...(fresh.includes('details') ? [push(l, true)] : [])]));
      // The phone number is only ever given out here, once the form is complete.
      return reply({ ok: true, ref: l.id, phone: showPhone(c.owner_phone), wa: intl(c.owner_phone) });
    }
    const d: any = parse(b); if (!d) return reply({ ok: false }, 400);
    const [{ mine, all }] = await sql`select count(*) filter(where email=${d.email}::text or phone=${d.phone}::text)::int mine, count(*)::int as all from ${s}.leads where created_at>now()-interval '1 hour'`;
    if (mine >= 3 || all >= 60) return reply({ ok: false, why: 'busy' }, 429);
    const [l] = await sql`insert into ${s}.leads ${sql({ ...d, answers: sql.json(d.answers) } as any)} returning *`;
    await sql`insert into ${s}.messages ${sql(plan(d).map((m: any) => ({ ...m, lead_id: l.id })))}`;
    // The visitor waits for their own reply only. The owner's alerts finish in the background.
    const own = Promise.all([send(l, 'alert', self), push(l, false)]); (globalThis as any).EdgeRuntime?.waitUntil?.(own);
    const sent = d.email ? await send(l, 'reply', self) : false;
    return reply({ ok: true, ref: l.id, emailed: sent });
  } catch (e) { console.error(e); return reply({ ok: false }, 500); }
});
