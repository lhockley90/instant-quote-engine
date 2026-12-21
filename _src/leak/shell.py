"""The frame every page shares: head, header, footer, front desk and structured data."""
import os, html, json, datetime
BASE = os.environ.get('SITE_BASE', 'https://aiengineered.co.uk').rstrip('/')
EMAIL = 'hello@aiengineered.co.uk'
ADDRESS = os.environ.get('BUSINESS_ADDRESS', '')   # plain text: only used if the hidden one below is ever removed
# The business address is a home address, so it's never written out in plain text: it's reversed and base64-encoded,
# and only shown on the noindexed business details page when a visitor presses the button. Keeps it out of Google,
# AI crawlers and text searches of this public repo, while still being there for anyone who needs it (UK law).
ADDRESS_HIDDEN = os.environ.get('BUSINESS_ADDRESS_HIDDEN', 'RUY0IDJWQyB5cnRuZXZvQyAseWF3c2duaUsgMjU=')
OWNER = 'Liam Hockley'                              # legal notices only, never in the marketing pages
V = '12'
TODAY = datetime.date.today().isoformat()
TODAY_LONG = datetime.date.today().strftime('%-d %B %Y')
e = lambda s: html.escape(str(s), quote=True)
LOGO = '<svg viewBox="0 0 30 24" width="30" height="24" aria-hidden="true"><path d="M0 12h30" stroke="#4f8b99" stroke-width="10"/><path d="M0 12h30" stroke="#b3eef3" stroke-width="4"/><rect x="10" y="2" width="10" height="20" rx="2.5" fill="#ecf7f7"/></svg>AiEngineered'
ORG = {"@type": "ProfessionalService", "@id": BASE + "/#org", "name": "AiEngineered", "alternateName": ["AI Engineered", "Ai Engineered"], "url": BASE + "/", "priceRange": "From £295", "foundingDate": "2026", "logo": BASE + "/icon-512.png", "image": BASE + "/og.png", "email": EMAIL,
       "description": "AiEngineered is a UK business that finds where small businesses lose customers and money, then fixes it with instant replies, online booking, follow-ups, reviews and search.",
       "slogan": "Where is your business leaking money? We find it, then we fix it.", "areaServed": {"@type": "Country", "name": "United Kingdom"},
       "knowsAbout": ["Lead capture", "Automated enquiry replies", "Online booking and deposits", "Quote follow-up", "Google Business Profile", "Search engine optimisation", "Customer retention", "Review requests"],
       "contactPoint": {"@type": "ContactPoint", "contactType": "sales", "email": EMAIL, "url": BASE + "/contact/", "availableLanguage": "en"}}
SITE = {"@type": "WebSite", "@id": BASE + "/#site", "url": BASE + "/", "name": "AiEngineered", "alternateName": ["AI Engineered", "aiengineered.co.uk"], "inLanguage": "en-GB", "publisher": {"@id": BASE + "/#org"}}
def ld(graph): return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>'
def crumbs(items): return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + p} for i, (n, p) in enumerate(items)]}
def faq_ld(items): return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}

def head(path, title, desc, graph=None, noindex=False, css=('shell', 'aie'), kind='article', extra='', seo=None):
    """seo: the search-result title, when it should differ from the on-page heading (title is still used for sharing)."""
    s = seo or title
    full = s if 'AiEngineered' in s or len(s) + 15 > 65 else s + ' | AiEngineered'
    assert len(full) <= 65, f'title over 65 characters (Bing limit): {full}'
    assert len(desc) <= 160, f'description over 160 characters: {desc}'
    return f'''<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{extra}<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="{'noindex' if noindex else 'index,follow,max-image-preview:large,max-snippet:-1'}">
{'' if noindex else f'<link rel="canonical" href="{BASE}{path}">'}
<meta property="og:type" content="{kind}"><meta property="og:site_name" content="AiEngineered"><meta property="og:locale" content="en_GB">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{BASE}{path}"><meta property="og:image" content="{BASE}/og.png"><meta property="og:image:alt" content="Where is your business leaking money? We find it, then we fix it.">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#07202a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&display=swap">
{''.join(f'<link rel="stylesheet" href="/assets/{c}.css?v={V}">' for c in css)}
{ld([ORG, SITE] + graph) if graph is not None else ''}
</head>'''

NAV = [('/#fixes', 'What we fix'), ('/for/', 'Who it’s for'), ('/guides/', 'Common problems'), ('/pricing/', 'Prices'), ('/contact/', 'Contact')]
def header(path='/'):
    li = ''.join(f'<a href="{h}"{" aria-current=page" if h == path else ""}>{t}</a>' for h, t in NAV)
    return f'''<a class="skip" href="#main">Skip to the page</a>
<header class="hd"><div class="in"><a class="logo" href="/" aria-label="AiEngineered home">{LOGO}</a><nav aria-label="Main">{li}</nav>
<button class="hbtn" type="button" data-desk>Ask<span class="long"> a question</span></button>
<details class="menu"><summary aria-label="Menu"><svg width="22" height="22" viewBox="0 0 22 22" stroke="#ecf7f7" stroke-width="2" aria-hidden="true"><path d="M2 6h18M2 11h18M2 16h18"/></svg></summary><div><a href="/#top">Free leak check</a>{li}</div></details>
</div></header>'''

def footer(services, sectors, guides, scripts=('lead',), bar=True):
    ul = lambda items: '<ul>' + ''.join(f'<li><a href="{h}">{e(t)}</a></li>' for h, t in items) + '</ul>'
    return f'''<footer class="ft"><div class="in">
<div><a class="logo" href="/">{LOGO}</a><p>We find where businesses lose customers, then fix it.</p><p><a href="mailto:{EMAIL}">{EMAIL}</a></p></div>
<div><h2>What we fix</h2>{ul([(f'/{s["slug"]}/', s['name']) for s in services] + [('/missed-enquiry-calculator/', 'Missed enquiry calculator')])}</div>
<div><h2>Who it’s for</h2>{ul([(f'/for/{s["slug"]}/', s['name']) for s in sectors])}</div>
<div><h2>Common problems</h2>{ul([(f'/guides/{g["slug"]}/', g['short']) for g in guides[:6]] + [('/guides/', 'All problems')])}</div>
<div><h2>AiEngineered</h2>{ul([('/pricing/', 'Prices'), ('/about/', 'About'), ('/contact/', 'Contact'), ('/privacy/', 'Privacy'), ('/business-details/', 'Business details'), ('/accessibility/', 'Accessibility')])}</div>
<p class="legal">© {datetime.date.today().year} AiEngineered. <a href="/business-details/">Who runs this site</a></p>
</div></footer>
<dialog id="desk" aria-labelledby="deskT"><div class="dh"><div><h2 id="deskT">Front desk</h2><p>Automated, answers in seconds</p></div><button type="button" id="closeDesk" aria-label="Close"><svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="2"><path d="M3 3l12 12M15 3L3 15"/></svg></button></div>
<div id="log" aria-live="polite"></div><div id="quick"></div><form id="deskForm"><label class="sr" for="deskIn">Your question</label><input id="deskIn" autocomplete="off" placeholder="Type a question"><button type="submit">Send</button></form></dialog>
{'<div id="bar" role="region" aria-label="Free leak check" hidden><span id="barT"></span><a href="#getcheck" id="barB"></a></div>' if bar else ''}
{''.join(f'<script src="/assets/{s}.js?v={V}" defer></script>' for s in scripts)}
</body>
</html>
'''
