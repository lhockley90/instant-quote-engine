"""The frame every page shares: head, header, footer, front desk and structured data."""
import os, html, json, datetime, re
BASE = os.environ.get('SITE_BASE', 'https://aiengineered.co.uk').rstrip('/')
EMAIL = 'hello@aiengineered.co.uk'
ADDRESS = os.environ.get('BUSINESS_ADDRESS', '')   # plain text: only used if the hidden one below is ever removed
# The business address is a home address, so it's never written out in plain text: it's reversed and base64-encoded,
# and only shown on the noindexed business details page when a visitor presses the button. Keeps it out of Google,
# AI crawlers and text searches of this public repo, while still being there for anyone who needs it (UK law).
ADDRESS_HIDDEN = os.environ.get('BUSINESS_ADDRESS_HIDDEN', 'RUY0IDJWQyB5cnRuZXZvQyAseWF3c2duaUsgMjU=')
OWNER = 'Liam Hockley'                              # legal notices only, never in the marketing pages
V = '16'
# Filled in by build.py when a page is written: the day its words last really changed (kept in dates.json), not the day of the build.
TODAY, TODAY_LONG = '@@ISO@@', '@@LONG@@'
e = lambda s: html.escape(str(s), quote=True)
LOGO = '<img src="/aiengineered-logo.svg" alt="AiEngineered" width="253" height="34">'
# An online business, not a local one: there's no public address, and Google expects one for every kind of local business.
ORG = {"@type": "OnlineBusiness", "@id": BASE + "/#org", "name": "AiEngineered", "alternateName": ["aiengineered", "AI Engineered", "Ai Engineered"], "url": BASE + "/", "foundingDate": "2026", "email": EMAIL,
       "logo": {"@type": "ImageObject", "@id": BASE + "/#logo", "url": BASE + "/aiengineered-logo.png", "contentUrl": BASE + "/aiengineered-logo.png", "width": 1024, "height": 1024, "caption": "AiEngineered"}, "image": {"@id": BASE + "/#logo"},
       "description": "AiEngineered is a UK business that finds where small businesses lose customers and money, then fixes it with AI automation: instant replies, online booking, follow-ups, reviews and search.",
       "disambiguatingDescription": "An AI automation company for UK small businesses. Not an engineering, machining or construction firm, and not connected to businesses with similar names.",
       "slogan": "Where is your business leaking money? We find it, then we fix it.", "areaServed": {"@type": "Country", "name": "United Kingdom"},
       "knowsAbout": ["AI automation for small businesses", "AI receptionists", "Automated enquiry replies", "Missed call text back", "Lead capture", "Online booking and deposits", "Quote follow-up", "Google Business Profile", "Search engine optimisation", "Being found in AI search", "Customer retention", "Review requests"],
       "contactPoint": {"@type": "ContactPoint", "contactType": "sales", "email": EMAIL, "url": BASE + "/contact/", "areaServed": "GB", "availableLanguage": "en"}}
# Addresses of AiEngineered's own social and review pages go here once they exist, e.g. 'https://www.linkedin.com/company/...'. They tell Google and AI tools these are all the same business.
SOCIAL = []
if SOCIAL: ORG["sameAs"] = SOCIAL
SITE = {"@type": "WebSite", "@id": BASE + "/#site", "url": BASE + "/", "name": "AiEngineered", "alternateName": ["aiengineered", "AI Engineered", "aiengineered.co.uk"], "inLanguage": "en-GB", "publisher": {"@id": BASE + "/#org"}}
def ld(graph): return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>'
def crumbs(items): return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + p} for i, (n, p) in enumerate(items)]}
def faq_ld(items): return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}

def share(path): return '/share/' + (path.strip('/').replace('/', '-') or 'home') + '.jpg'
def page_graph(path, name, desc, graph):
    """Every page gets one page record, tied to the site, its picture and its trail."""
    u = BASE + path; g = [dict(x) for x in graph]
    page = next((x for x in g if str(x.get('@type', '')).endswith('Page') and x['@type'] != 'FAQPage'), None)
    if page is None: page = {"@type": "WebPage"}; g.insert(0, page)
    trail = next((x for x in g if x.get('@type') == 'BreadcrumbList'), None)
    if trail: trail['@id'] = u + '#trail'; page['breadcrumb'] = {"@id": u + '#trail'}
    for k, v in {"@id": u + '#page', "url": u, "name": name, "description": desc, "isPartOf": {"@id": BASE + '/#site'}, "inLanguage": "en-GB", "dateModified": TODAY, "primaryImageOfPage": {"@type": "ImageObject", "url": BASE + share(path), "width": 1200, "height": 630}}.items(): page.setdefault(k, v)
    return g

def head(path, title, desc, graph=None, noindex=False, css=('shell', 'aie'), kind='article', extra='', seo=None):
    """seo: the search-result title, when it should differ from the on-page heading (title is still used for sharing)."""
    s = seo or title
    full = s if 'AiEngineered' in s or len(s) + 15 > 65 else s + ' | AiEngineered'
    assert len(full) <= 65, f'title over 65 characters (Bing limit): {full}'
    assert len(desc) <= 160, f'description over 160 characters: {desc}'
    pic = share('/' if noindex else path)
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
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{BASE}{path}"><meta property="og:image" content="{BASE}{pic}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#070c18">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192"><link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&display=swap">
{''.join(f'<link rel="stylesheet" href="/assets/{c}.css?v={V}">' for c in css)}
{ld([ORG, SITE] + page_graph(path, full, desc, graph)) if graph is not None else ''}
</head>'''

NAV = [('/#fixes', 'What we fix'), ('/for/', 'Who it’s for'), ('/guides/', 'Common problems'), ('/pricing/', 'Prices'), ('/contact/', 'Contact')]
def header(path='/'):
    li = ''.join(f'<a href="{h}"{" aria-current=page" if h == path else ""}>{t}</a>' for h, t in NAV)
    return f'''<a class="skip" href="#main">Skip to the page</a>
<header class="hd"><div class="in"><a class="logo" href="/" aria-label="AiEngineered home">{LOGO}</a><nav aria-label="Main">{li}</nav>
<button class="hbtn" type="button" data-desk>Ask<span class="long"> a question</span></button>
<details class="menu"><summary aria-label="Menu"><svg width="22" height="22" viewBox="0 0 22 22" stroke="#f1f5ff" stroke-width="2" aria-hidden="true"><path d="M2 6h18M2 11h18M2 16h18"/></svg></summary><div><a href="/#top">Free leak check</a>{li}</div></details>
</div></header>'''

def footer(services, sectors, guides, scripts=('lead',), bar=True):
    ul = lambda items: '<ul>' + ''.join(f'<li><a href="{h}">{e(t)}</a></li>' for h, t in items) + '</ul>'
    return f'''<footer class="ft"><div class="in">
<div><a class="logo" href="/">{LOGO}</a><p>We find where businesses lose customers, then fix it.</p><p><a href="mailto:{EMAIL}">{EMAIL}</a></p></div>
<div><h2>What we fix</h2>{ul([(f'/{s["slug"]}/', s['name']) for s in services] + [('/guides/missed-call-text-back/', 'Missed calls'), ('/free-business-check/', 'Free business check'), ('/missed-enquiry-calculator/', 'Missed enquiry calculator')])}</div>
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
