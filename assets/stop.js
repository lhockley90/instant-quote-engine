/* The stop link in our emails lands here and asks first, because email scanners open links by themselves. */
(function () {
  const b = document.getElementById('stopB'), t = document.getElementById('stopT'), id = location.hash.slice(1);
  if (!/^[0-9a-f-]{36}$/.test(id)) { t.textContent = 'This link isn\u2019t complete. Reply stop to any of our messages and we\u2019ll do it for you.'; b.remove(); return; }
  b.onclick = async () => { b.disabled = true; try { const r = await fetch('https://pgcahzxhuzqzqantvmpg.supabase.co/functions/v1/leads?stop=' + id, { method: 'POST' }); if (!r.ok) throw 0; t.textContent = 'Done. We won\u2019t send you any more messages.'; b.remove(); } catch (e) { b.disabled = false; t.textContent = 'That didn\u2019t work. Try again, or reply stop to any of our messages.'; } };
})();
