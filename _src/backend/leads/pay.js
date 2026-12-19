// Taking the second half. Everything that decides what gets charged is here, so it can be tested without Stripe or a database.
export const form = (o, pre = '') => Object.entries(o).flatMap(([k, v]) => { const n = pre ? `${pre}[${k}]` : k; return v == null ? [] : typeof v === 'object' ? form(v, n) : [[n, String(v)]]; });
export const pounds = n => '£' + (n / 100).toLocaleString('en-GB', { minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: 2 });
export const isSession = v => /^cs_[A-Za-z0-9_]{10,200}$/.test(String(v));
const str = (v, n = 120) => (v == null ? null : String(v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n) || null);
// A finished checkout from one of our links becomes a job. Anything else in the Stripe account is ignored.
export function jobFrom(s, packs) {
  const pack = packs.find(p => p.id === s?.metadata?.pack), pi = s?.payment_intent, pm = pi?.payment_method;
  if (s?.metadata?.offer !== 'aie-fix' || !pack || s.payment_status !== 'paid' || !isSession(s.id)) return null;
  const id = v => (typeof v === 'string' ? v : v?.id) || null, d = s.customer_details || {};
  return { session: s.id, pack: pack.id, customer: id(s.customer), method: id(pm), card: str(pm?.card?.last4, 4), paid_at: new Date(s.created * 1000),
    email: str(d.email, 200)?.toLowerCase() ?? null, phone: str(d.phone, 24), name: str(d.individual_name ?? d.name, 80), business: str(s.collected_information?.business_name ?? d.business_name) };
}
const why = r => { const e = r.body?.error; if (r.status === 401) return 'Stripe doesn\u2019t recognise the key. Check it was copied in full.'; if (r.status === 403) return 'The Stripe key is missing a permission: ' + str(e?.message, 200); return str(e?.message, 200) || `Stripe answered ${r.status}.`; };
const outcome = x => ['active', 'trialing'].includes(x.status) ? { status: 'done', subscription: x.id } : { status: 'needs_card', subscription: x.id, link: x.latest_invoice?.hosted_invoice_url ?? null };
// Charges the second half plus the first month, and starts the monthly plan. Looks for a plan already made for this job first, and sends
// the same idempotency key every time, so pressing twice, or a dropped connection, can't charge twice.
export async function finish(job, pack, api) {
  if (!job.customer || !job.method) return { status: 'building', error: 'Stripe didn\u2019t keep this card, so the customer needs a new link.' };
  const had = await api('GET', '/v1/subscriptions', { customer: job.customer, status: 'all', limit: 100, expand: ['data.latest_invoice'] });
  if (!had.ok) return { status: 'building', error: why(had) };
  const mine = had.body.data.filter(x => x.metadata?.session === job.session), open = mine.find(x => !['canceled', 'incomplete_expired'].includes(x.status));
  if (open) return outcome(open);
  const r = await api('POST', '/v1/subscriptions', { customer: job.customer, default_payment_method: job.method, items: [{ price: pack.monthly_price }], add_invoice_items: [{ price: pack.half_price }],
    off_session: true, payment_behavior: 'allow_incomplete', description: `AiEngineered monthly plan: ${pack.name.toLowerCase()}`, metadata: { offer: 'aie-fix', pack: pack.id, session: job.session }, expand: ['latest_invoice'] }, `aie-${job.session}-${mine.length}`);
  return r.ok ? outcome(r.body) : { status: 'building', error: why(r) };
}
// For a job whose bank asked the customer to approve: has it gone through since?
export async function recheck(job, api) {
  const r = await api('GET', `/v1/subscriptions/${job.subscription}`, { expand: ['latest_invoice'] });
  if (!r.ok) return null;
  return ['canceled', 'incomplete_expired'].includes(r.body.status) ? { status: 'building', error: 'They didn\u2019t approve it in time. Press the button to try again.' } : outcome(r.body);
}
