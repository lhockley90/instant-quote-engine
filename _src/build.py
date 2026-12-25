#!/usr/bin/env python3
"""Builds the AiEngineered static site into ./out (served by Vercel from the 'website' branch)."""
import datetime, hashlib, html, json, os, re, shutil, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'leak'))
import site_pages
from pricing import FIXES_INCLUDE, FROM
from shell import BASE, EMAIL, head, header, share
from site_pages import FT, PROBLEMS, HOME_FAQ, SECTORS, SERVICES

INDEXNOW_KEY = '7f3c9a1e5b8d4c2fa6e1d0b9c8a7f6e5'
BING_VERIFY = '2B04E7CB8BDE74BFDDADEE21380A2A41'   # msvalidate.01 value from Bing Webmaster Tools
OUT = 'out'
BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Bingbot', 'Applebot', 'Applebot-Extended']

# The instant quote calculator was retired in December 2026. Each old address goes to the closest page that's still here.
CALC = '/instant-quote-calculator/'
TRADES = ['roofers', 'plumbers', 'electricians', 'builders', 'driveway-installers', 'heating-engineers', 'carpenters-joiners', 'plasterers', 'painters-decorators', 'tilers', 'air-conditioning-installers', 'window-door-fitters']
MOVED = {**{CALC + t + '/': '/for/trades/' for t in TRADES},
         **{CALC + t + '/': '/for/clinics-dentists/' for t in ['aesthetics-clinics', 'cosmetic-dentists', 'cosmetic-surgery-clinics']},
         CALC + 'tattoo-studios/': '/for/tattoo-studios/', CALC + 'hair-salons/': '/for/salons-beauty/',
         **{CALC + t + '/': '/for/' for t in ['wedding-photographers', 'wedding-florists', 'dog-groomers', 'cake-makers', 'newborn-family-photographers']},
         CALC: '/', '/faq/': '/', '/thanks/': '/', '/terms/': '/business-details/',
         '/guides/add-a-quote-calculator-to-your-website/': '/guides/should-you-show-prices-on-your-website/',
         '/guides/quote-calculator-vs-contact-form/': '/guides/website-visitors-but-no-enquiries/'}
# Short addresses to say, type or put in a bio. They mark where the visitor came from, so the desk can count it.
SHORT = {**{k: f'/?utm_source={v}' for k, v in {'ig': 'instagram', 'fb': 'facebook', 'tt': 'tiktok', 'yt': 'youtube', 'li': 'linkedin', 'wa': 'whatsapp', 'call': 'phone-call', 'card': 'card'}.items()},
         **{k: f'/?k={v}&utm_source=message' for k, v in {'clinic': 'clinic', 'dentist': 'clinic', 'salon': 'salon', 'tattoo': 'tattoo', 'trade': 'trade', 'venue': 'venue', 'restaurant': 'venue', 'firm': 'firm', 'shop': 'shop', 'check': 'other'}.items()}}

# When each page's words last changed. Google ignores dates that move on every build, so a date only moves when the words do.
DATES = json.load(open('dates.json')) if os.path.exists('dates.json') else {}
SEEN = {}
def stamp(path, content):
    if '@@' not in content and not path.endswith('/'): return content
    m = re.search(r'<main.*?</main>', content, re.S)
    words = ' '.join(html.unescape(re.sub(r'<aside.*?</aside>|<[^>]+>', ' ', m.group(0) if m else content, flags=re.S)).replace('@@LONG@@', '').split())
    key = hashlib.sha1(words.encode()).hexdigest()[:12]; old = DATES.get(path, {})
    day = old['date'] if old.get('words') in (key, 'keep') else datetime.date.today().isoformat()
    SEEN[path] = {'date': day, 'words': key}
    return content.replace('@@ISO@@', day).replace('@@LONG@@', datetime.date.fromisoformat(day).strftime('%-d %B %Y'))

def write(path, content):
    content = stamp(path, content)
    fp = os.path.join(OUT, path.strip('/'), 'index.html') if path.endswith('/') else os.path.join(OUT, path.lstrip('/'))
    os.makedirs(os.path.dirname(fp) or OUT, exist_ok=True)
    open(fp, 'w', encoding='utf-8').write(content)

def build():
    if os.path.exists(OUT): shutil.rmtree(OUT)
    shutil.copytree('static', OUT)
    write('/' + INDEXNOW_KEY + '.txt', INDEXNOW_KEY)
    urls, guides = site_pages.build_new(write, f'<meta name="msvalidate.01" content="{BING_VERIFY}">\n')
    write('/404.html', head('/404', 'Page not found', 'Page not found.', noindex=True, kind='website') + f'<body>{header("")}<main id="main"><section class="top2" id="top" data-nobar><div class="wrap"><h1>That page isn’t here.</h1><p class="lede">Try the <a href="/">home page</a>, <a href="/guides/">common problems</a> or <a href="/for/">your type of business</a>.</p></div></section></main>' + FT(guides))
    write('/robots.txt', 'User-agent: *\nAllow: /\n\n# AI search and assistant crawlers are welcome\n' + ''.join(f'User-agent: {b}\nAllow: /\n\n' for b in BOTS) + f'Sitemap: {BASE}/sitemap.xml\n')
    write('/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{BASE}{p}</loc><lastmod>{SEEN[p]["date"]}</lastmod><priority>{pr}</priority></url>\n' for p, pr in urls) + '</urlset>\n')
    line = lambda folder, xs: [f'- [{x["title"]}]({BASE}/{folder}{x["slug"]}/): {x["answer"]}' for x in xs]
    write('/llms.txt', '\n'.join(['# AiEngineered', '', '> AiEngineered is a UK business that finds where small businesses lose customers and money, then fixes it. The free leak check asks eight questions and returns a ranked list. Fixes include a 24-hour automated front desk, online booking with deposits, quote follow-ups, reviews, repeat-customer reminders and getting found on Google and AI search.', '',
        'AiEngineered is not an engineering, machining or construction firm, and is not connected to businesses with similar names.', '', '## How it works', f'- Find: a [free eight-question check]({BASE}/free-business-check/), then a person looks at the business within one working day.', f'- Fix: the biggest leak first, at one fixed price agreed in writing. One fix starts at {FROM}. Larger businesses cost more.', '- Keep: an optional monthly plan with a short leak report. 30 days’ notice to stop.', '',
        '## Prices', f'- One fix starts at {FROM}. Setup covers building it, connecting it and testing it. The monthly fee covers hosting, small changes, repairs, a report and help. Details: {BASE}/pricing/', *[f'- {n}: ' + '; '.join(xs) for n, _, xs in FIXES_INCLUDE], '',
        '## What it fixes', *line('', SERVICES), '', '## By type of business', *line('for/', SECTORS), '', '## Problems it fixes', *line('guides/', PROBLEMS), f'- [Missed enquiry calculator]({BASE}/missed-enquiry-calculator/): works out what unanswered enquiries cost a business.', '',
        '## Common questions', *[f'- {q} {a}' for q, a in HOME_FAQ], '', '## Contact', f'- Contact form: {BASE}/contact/', f'- Email: {EMAIL}', '- Replies are instant. A person answers within one working day.', '']))
    write('/site.webmanifest', json.dumps({"name": "AiEngineered", "short_name": "AiEngineered", "description": "Find where your business loses customers, then fix it.", "start_url": "/", "display": "browser", "background_color": "#070c18", "theme_color": "#070c18",
        "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}))
    redirects = []
    if os.environ.get('REDIRECT_VERCEL_HOST') == '1':
        redirects += [{"source": "/(.*)", "has": [{"type": "host", "value": h}], "destination": BASE + "/$1", "permanent": True} for h in ['aiengineered.vercel.app', 'aiengineered-hone9.vercel.app', 'aiengineered-git-website-hone9.vercel.app']]
    redirects += [{"source": a.rstrip('/') + '/', "destination": b, "permanent": True} for a, b in MOVED.items()]
    redirects += [{"source": f'/{a}/', "destination": b, "permanent": False} for a, b in SHORT.items()]
    write('/vercel.json', json.dumps({
        "cleanUrls": True, "trailingSlash": True,
        "headers": [{"source": "/assets/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=604800"}]},
                    {"source": "/share/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=86400"}]},
                    {"source": "/(.*)", "headers": [{"key": "X-Content-Type-Options", "value": "nosniff"}, {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"},
                                                    {"key": "Strict-Transport-Security", "value": "max-age=63072000"}, {"key": "X-Frame-Options", "value": "SAMEORIGIN"}]}],
        "redirects": redirects}, indent=1))
    live = {p for p, _ in urls} | {'/business-details/'}
    assert len({p for p, _ in urls}) == len(urls), 'a page is listed twice'
    assert all(b in live for b in MOVED.values()), 'an old address points nowhere'
    assert not (live & set(MOVED)) and not (live & {f'/{a}/' for a in SHORT}), 'a redirect hides a real page'
    missing = [p for p, _ in urls if not os.path.exists(OUT + share(p))]
    if missing: print('NO SHARE IMAGE for', missing, '- run share.py, then build again')
    json.dump({k: SEEN[k] for k in sorted(SEEN)}, open('dates.json', 'w'), indent=1)
    print('built', len(urls), 'indexable pages into', OUT)
    return urls

if __name__ == '__main__':
    build()
