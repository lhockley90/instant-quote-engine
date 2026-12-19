"""Builds the home page, the business-type pages, the fixes, the guides, the calculator and the legal pages."""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from shell import *
from problems import GENERAL, TRADE, PROBLEMS
import pricing
from pricing import FROM, MONTHLY, SETUP
from sectors import SECTORS
from services import SERVICES

def stack(h):
    """Give each cell its column name so tables read properly on a phone."""
    def one(m):
        t = m.group(0); heads = [re.sub('<[^>]+>', '', x) for x in re.findall(r'<th>(.*?)</th>', t)]
        def row(r):
            i = iter(heads)
            return re.sub(r'<td>', lambda _: f'<td data-l="{e(next(i, ""))}">', r.group(0))
        return re.sub(r'<tr><td>.*?</tr>', row, t, flags=re.S)
    return re.sub(r'<table class="stack">.*?</table>', one, h, flags=re.S)
def details(items): return ''.join(f'<details{"" if i else " open"}><summary>{e(q)}</summary><p>{e(a)}</p></details>' for i, (q, a) in enumerate(items))
def curl(h):
    """Curly quotes in the words, never inside tags."""
    out = []
    for part in re.split(r'(<[^>]+>)', h):
        if not part.startswith('<'):
            part = re.sub(r'(?<=\w)\'|\'(?=\d0s)', '’', part.replace('&quot;', '"').replace('&#x27;', "'")); part = re.sub(r'(^|[\s(\[])"', r'\1“', part).replace('"', '”'); part = re.sub(r'(^|[\s(\[])\'', r'\1‘', part).replace("'", '’')
        out.append(part)
    return ''.join(out)
def crumb(items): return '<p class="crumbs">' + ' / '.join(f'<a href="{p}">{e(n)}</a>' if p else e(n) for n, p in items) + '</p>'
def links(items, wide=False): return f'<ul class="links{" wide" if wide else ""}">' + ''.join(f'<li><a href="{h}">{e(t)}<span>{e(d)}</span></a></li>' for h, t, d in items) + '</ul>'
def ask(title='Want us to check yours?', sub='Leave an email address or mobile number. You get a reply in seconds and a person looks at your business within one working day. Free.', label='Check my business'):
    return f'<section id="ask"><div class="wrap"><div class="narrow"><div id="getcheck" data-box data-nobar data-title="{e(title)}" data-sub="{e(sub)}" data-label="{e(label)}"><h2 class="h3">{e(title)}</h2><p>{e(sub)} Email <a href="mailto:{EMAIL}">{EMAIL}</a>.</p></div></div></div></section>'
FT = lambda guides, scripts=('lead',), bar=True: footer(SERVICES, SECTORS, guides, scripts, bar)

FIXES = [('found','Get found','Show up on Google, on Maps and when people ask AI',['Google Business Profile set up properly','Pages for what you do and where you do it','Details laid out so AI tools can read them','Nobody can promise you first place, and we won’t'],'/google-and-ai-search/','How we get you found'),
 ('catch','Catch enquiries','Forms, instant price guides and a chat that never closes',['One short form that works on any phone','A price guide, so people stop asking “how much?”','Works from a link in your social media bio'],'/guides/should-you-show-prices-on-your-website/','Should you show your prices?'),
 ('reply','Reply and chase','An answer in seconds, then polite follow-ups',['Replies day and night, in your wording','Follows up people who go quiet','Stops the moment they answer or say no','Anything it can’t answer comes to you'],'/ai-receptionist/','More on the 24-hour front desk'),
 ('paid','Get paid','Online booking, deposits and payments',['People pick a time that’s really free','A deposit holds it, so there’s more reason to turn up','Goes straight into your calendar'],'/online-booking-deposits/','More on booking and deposits'),
 ('back','Bring them back','Reminders, offers and loyalty',['A nudge when they’re due again','Win-back offers for people who’ve drifted','A simple loyalty count, no app needed'],'/reviews-and-repeat-customers/','More on repeat customers'),
 ('trust','Build trust','Reviews and your best work, where people decide',['A review request every time, sent for you','Goes to everybody, because Google doesn’t allow picking only happy ones','Photos of your work next to the booking button'],'/reviews-and-repeat-customers/','More on reviews'),
 ('time','Save time','Everybody in one list, with call-back alerts',['New, quoted and booked in one place','The next message goes out by itself','An alert when somebody needs you in person'],'/ai-receptionist/','More on the 24-hour front desk'),
 ('nums','Know your numbers','Where people come from and where they stop',['Which posts, searches and links bring people in','Which of those turn into bookings','One short leak report a month'],'/missed-enquiry-calculator/','Work out what missed enquiries cost')]
KINDS = [('clinic','Clinic','Clinic or dentist'),('salon','Salon','Salon or beauty business'),('tattoo','Tattoo','Tattoo or piercing studio'),('trade','Trade','Trade or home service'),('venue','Venue','Venue or restaurant'),('firm','Firm','Professional firm'),('shop','Shop','Shop or online store'),('other','Other','Different kind of business')]
HOME_FAQ = [('What does AiEngineered do?', 'We find where a business loses customers and money, then fix it. That could mean getting found on Google, answering enquiries in seconds, taking bookings and deposits, following up quotes or bringing past customers back.'),
 ('How do I find out where my business is losing money?', 'Follow a customer from finding you to coming back, and ask what happens at each step. Wherever the answer is “nothing” or “I don’t know”, you have a leak. Our free check asks those eight questions and puts the answers in order.'),
 ('What does it cost?', f'The check is free. One fix starts at {FROM} to keep it running. That covers the setup, hosting, small changes, repairs and a monthly report. Larger businesses cost more, and you get your exact price in writing before anything starts.'),
 ('Do I need a new website?', 'No. Most fixes can be added to the site you have, or run from a link in your social media bio. If your site is the leak, we’ll say so.'),
 ('How fast are the replies?', 'Website enquiries get an automatic reply in seconds, day or night. Phone calls and social media messages are only covered if we set those up for you.'),
 ('Will it sound like a robot?', 'You agree the wording first, so it sounds like you. It tells people it’s automated, and anything it can’t answer comes to you.'),
 ('Can I stop?', 'Yes. Monthly plans stop with 30 days’ notice, and you keep your domain, your content and your customer list.'),
 ('What kinds of business is this for?', 'Any business that takes enquiries, bookings or orders: clinics, salons, studios, trades, venues, firms, shops and anything in between.')]
PROMISES = [('The check is free','You keep the leak list whether you hire us or not.'),('One price, in writing','You agree it before any work starts, and it doesn’t change halfway through.'),('See it before it’s live','You try the fix yourself first. Nothing goes in front of your customers until you say so.'),('No pretending','Automated replies say they’re automated. A person handles what they can’t answer.'),('It stays yours','Your domain, your content and your customer list belong to you, even if you leave.'),('No long tie-in','Monthly plans stop with 30 days’ notice.')]
LINES = {'clinic': 'Evening enquiries, price questions, empty chairs and missed recalls.', 'salon': 'Unanswered messages, no-shows and clients who forget to rebook.', 'tattoo': 'Vague DMs, slow deposits and clients you never hear from again.', 'trade': 'Missed calls on site, wasted visits and quotes that go quiet.', 'venue': 'Hidden prices, viewings that fade and empty weekdays.', 'firm': 'Slow first contact, unclear fees and proposals nobody chases.', 'shop': 'Stock questions, orders by direct message and one-time buyers.'}
def step_svg(bad, rects):
    r = ''.join(f'<rect x="{x}" y="4" width="18" height="28" rx="3" fill="{"#ff7561" if bad else "#ecf7f7"}"/>' for x in rects)
    flow = '<path d="M0 18H150" stroke="#b3eef3" stroke-width="7"/><path d="M150 18H300" stroke="#b3eef3" stroke-width="2.5"/>' if bad else '<path d="M0 18H300" stroke="#b3eef3" stroke-width="7"/>'
    return f'<svg viewBox="0 0 300 56" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><path d="M0 18H300" stroke="#1f5361" stroke-width="16"/>{flow}{r}{"<circle cx=150 cy=41 r=3.5 fill=#ff7561 /><circle cx=155 cy=51 r=2.5 fill=#ff7561 />" if bad else ""}</svg>'

def home(guides, bing=''):
    desc = 'Find out where your business is losing customers and money. Free one-minute leak check, then fixes: instant replies, booking, follow-ups, reviews and Google.'
    kinds = ''.join(f'<a class="kb" href="/?k={k}" data-k="{k}">{t}</a>' for k, t, _ in KINDS)
    fixes = ''.join(f'''<div class="fix"><button type="button" aria-expanded="{'true' if i == 'reply' else 'false'}" aria-controls="d-{i}" data-f="{i}"><strong>{t}<em id="m-{i}"></em></strong><span class="d">{d}</span><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 3v16M3 11h16"/></svg></button><div class="demo" id="d-{i}"{'' if i == 'reply' else ' hidden'}><div><ul>{''.join(f'<li>{x}</li>' for x in ul)}</ul><p class="more"><a href="{h}">{ht}</a></p></div><div class="screen" id="s-{i}"></div></div></div>''' for i, t, d, ul, h, ht in FIXES)
    body = f'''<main id="main">
<section id="top" data-nobar><div class="wrap">
  <div class="say"><h1>Where is your business leaking money?</h1><p class="lede">We find it, then we fix it. Start with a free one-minute check.</p></div>
  <div class="pipe"><canvas id="pipe" role="img" aria-label="A pipe carrying customers through eight joints, from getting found to knowing your numbers."></canvas></div>
  <div class="ask"><div class="card" id="card" aria-live="polite"><div class="count"><span>Takes about a minute</span></div><h2 class="h3">What kind of business is it?</h2><div class="kinds">{kinds}</div><noscript><p>The check needs JavaScript. Email {EMAIL} and we’ll run it for you.</p></noscript></div></div>
</div></section>
<section id="list"><div class="wrap">
  <h2 id="listTitle">Your leak list</h2><p class="lede" id="listSub">It fills in as you answer. The leak closest to a sale goes to the top, because those people already want to buy.</p>
  <div class="two"><div><div id="first"></div><ul class="leaks" id="leaks"></ul></div><div>
    <div class="worth"><h3>What could it be worth?</h3><p class="small" style="margin-top:6px">Example numbers. Change them to match your business.</p>
      <div class="trio"><label for="cQuiet">Enquiries a month that go quiet<input id="cQuiet" type="number" inputmode="numeric" min="0" max="9999" value="10"></label><label for="cBook">Out of ten, how many would book<input id="cBook" type="number" inputmode="numeric" min="0" max="10" value="3"></label><label for="cVal">Typical job, in pounds<input id="cVal" type="number" inputmode="decimal" min="0" max="999999" value="100"></label></div>
      <div class="sum" id="sum" aria-live="polite">£300 a month</div><p class="small" id="sumYear" style="margin-top:6px">About £3,600 a year, if every one of them had been answered.</p></div>
    <div id="getcheck" data-box data-nobar></div></div></div>
</div></section>
<section id="fixes"><div class="wrap"><h2>Every leak has a fix. Try each one.</h2><p class="lede">Small working versions, shown the way they’d look for you. Prices and names in them are examples.</p>
  <div class="mine"><label for="kind2">Type of business<select id="kind2">{''.join(f'<option value="{k}"{" selected" if k == "other" else ""}>{o}</option>' for k, _, o in KINDS)}</select></label><label for="bizName">Your business name, if you like<input id="bizName" autocomplete="organization" maxlength="40"></label></div>
  <div id="fixList">{fixes}</div></div></section>
<section id="how"><div class="wrap"><h2>Find it, fix it, keep it fixed</h2><ol class="steps">
  <li>{step_svg(1, [141])}<h3>Find</h3><p>You answer eight questions. We look at how customers find you, reach you and what happens next.</p><b>Free</b></li>
  <li>{step_svg(0, [141])}<h3>Fix</h3><p>We fix the biggest leak first. You see it working before it goes live, and you can stop there.</p><b>From £{SETUP}, agreed in writing first</b></li>
  <li>{step_svg(0, [61, 141, 221])}<h3>Keep</h3><p>We keep it running and send you a short leak report each month, so you can see what it caught and what to fix next.</p><b>From £{MONTHLY} a month, with 30 days’ notice to stop</b></li></ol></div></section>
<section id="price"><div class="wrap"><h2>What it costs</h2><p class="lede">One fixed price for one fix, agreed in writing before we start. Here’s what it covers.</p>{pricing.card()}<p class="more">Larger businesses cost more, because there’s more to connect. <a href="/pricing/">See what each fix includes</a></p></div></section>
<section id="for"><div class="wrap"><h2>Made for how you work</h2><p class="lede">Every trade leaks in a different place. Here’s where to look in yours.</p>{links([(f'/for/{s["slug"]}/', s['name'], LINES[s['kind']]) for s in SECTORS], True)}</div></section>
<section id="promises" style="background:var(--panel)"><div class="wrap"><h2>What you can hold us to</h2><dl class="vows">{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in PROMISES)}</dl></div></section>
<section id="questions"><div class="wrap two"><div><h2>Questions people ask first</h2><p class="lede">Can’t see yours? The front desk answers straight away, day or night.</p><button class="btn ghost" type="button" data-desk style="margin-top:24px">Ask the front desk</button></div><div id="faq">{details(HOME_FAQ)}</div></div></section>
<section id="end" data-nobar><div class="wrap"><div><h2>Find your first leak</h2><p>Any kind of business. About a minute, no cost.</p></div><a class="btn" href="#top" id="again">Check my business</a></div></section>
</main>'''
    body = body.replace('<circle cx=150 cy=41 r=3.5 fill=#ff7561 /><circle cx=155 cy=51 r=2.5 fill=#ff7561 />', '<circle cx="150" cy="41" r="3.5" fill="#ff7561"/><circle cx="155" cy="51" r="2.5" fill="#ff7561"/>')
    graph = [{"@type": "WebPage", "@id": BASE + "/#page", "url": BASE + "/", "name": "Where is your business leaking money?", "description": desc, "isPartOf": {"@id": BASE + "/#site"}, "about": {"@id": BASE + "/#org"}, "dateModified": TODAY},
             {"@type": "OfferCatalog", "name": "What we fix", "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": s['name'], "url": f"{BASE}/{s['slug']}/", "provider": {"@id": BASE + "/#org"}}} for s in SERVICES]}, faq_ld(HOME_FAQ)]
    return head('/', 'Where is your business losing money? Free leak check', desc, graph, kind='website', extra=bing) + '\n<body>\n' + header('/') + body + FT(guides, ('lead', 'home'))

def article(path, trail, title, desc, answer, body, faqs, guides, schema, kind='', aside='', label='Short answer', after='', ask_title='Want us to check yours?', sell=False, sell_label='Get this fixed'):
    cr = crumbs([('Home', '/')] + [(n, p or path) for n, p in trail])
    return head(path, title, desc, [cr] + schema + ([faq_ld(faqs)] if faqs else [])) + f'''
<body{f' data-kind="{kind}"' if kind else ''}>
{header(path)}<main id="main">
<section class="top2" id="top" data-nobar><div class="wrap">{crumb([('Home', '/')] + trail)}<h1 style="max-width:24ch">{e(title)}</h1>
<div class="answer"><p><b>{label}</b>{answer}</p></div>
<div class="acts">{f'<a class="btn" href="#ask">{sell_label}</a>' if sell else ''}<a class="btn{' ghost' if sell else ''}" href="/{f'?k={kind}' if kind else ''}#top">{'Check my business' if sell else 'Take the free check'}</a>{'' if sell else '<button class="btn ghost" type="button" data-desk>Ask a question</button>'}</div>
<p class="meta">By AiEngineered. Updated {TODAY_LONG}.</p></div></section>
<section class="prose"><div class="wrap cols2"><article>{stack(curl(body))}</article>{aside}</div></section>
{after}
<section id="questions" style="background:var(--bg)"><div class="wrap two"><div><h2>Common questions</h2></div><div>{details(faqs)}</div></div></section>
{ask('Want this fixed?', 'Leave an email address or mobile number. You get a reply in seconds, then tell us where to look and we’ll send you a fixed price within one working day. One fix starts at ' + FROM + '.', 'Get my fixed price') if sell else ask(ask_title)}</main>''' + FT(guides)

def build_new(write, bing=''):
    """write(path, html). Returns [(path, priority)] for the sitemap."""
    urls, G = [], PROBLEMS
    write('/', home(G, bing)); urls.append(('/', '1.0'))
    svc = {s['slug']: s for s in SERVICES}
    def related(items, t='Often found with it'): return f'<aside class="aside"><h2 class="h3">{t}</h2>{links(items)}</aside>'
    for i, g in enumerate(PROBLEMS):
        p = f'/guides/{g["slug"]}/'; nxt = [GENERAL[(i + k) % len(GENERAL)] for k in (1, 2, 3)]; sec = next((x for x in SECTORS if x['kind'] == g.get('kind')), None); more = [(f'/for/{sec["slug"]}/', sec['name'] + ': where the leaks are', LINES[sec['kind']])] if sec else []
        s = [{"@type": "Article", "headline": g['title'], "description": g['desc'], "datePublished": "2026-12-19", "dateModified": TODAY, "author": {"@id": BASE + "/#org"}, "publisher": {"@id": BASE + "/#org"}, "mainEntityOfPage": BASE + p, "image": BASE + "/og.png", "inLanguage": "en-GB"}]
        write(p, article(p, [('Common problems', '/guides/'), (g['short'], '')], g['title'], g['desc'], g['answer'], g['body'], g['faqs'], G, s, kind=g.get('kind', ''), sell=True, aside=related(more + [(f'/guides/{n["slug"]}/', n['short'], n['desc'].split('. ')[0].split(':')[0].rstrip('.') + '.') for n in nxt] + [('/missed-enquiry-calculator/', 'Missed enquiry calculator', 'See what it costs you.')]))); urls.append((p, '0.8'))
    for s in SERVICES:
        p = f'/{s["slug"]}/'
        sc = [{"@type": "Service", "name": s['title'], "serviceType": s['name'], "description": s['desc'], "url": BASE + p, "provider": {"@id": BASE + "/#org"}, "areaServed": {"@type": "Country", "name": "United Kingdom"}, "audience": {"@type": "BusinessAudience", "name": "Small businesses"}}]
        write(p, article(p, [(s['name'], '')], s['title'], s['desc'], s['answer'], s['body'], s['faqs'], G, sc, label='In short', ask_title='See if it would help you', aside=related([(f'/{x["slug"]}/', x['name'], x['desc'].split('. ')[0] + '.') for x in SERVICES if x is not s], 'Other fixes'))); urls.append((p, '0.9'))
    for s in SECTORS:
        p = f'/for/{s["slug"]}/'; sv = {'clinic': ['ai-receptionist', 'online-booking-deposits', 'reviews-and-repeat-customers'], 'salon': ['online-booking-deposits', 'ai-receptionist', 'reviews-and-repeat-customers'], 'tattoo': ['online-booking-deposits', 'ai-receptionist', 'google-and-ai-search'], 'trade': ['ai-receptionist', 'google-and-ai-search', 'reviews-and-repeat-customers'], 'venue': ['ai-receptionist', 'online-booking-deposits', 'google-and-ai-search'], 'firm': ['ai-receptionist', 'google-and-ai-search', 'online-booking-deposits'], 'shop': ['reviews-and-repeat-customers', 'google-and-ai-search', 'ai-receptionist']}[s['kind']]
        body = '<h2>Where it usually leaks</h2>' + ''.join(f'<div class="leakrow"><h3>{e(a)}</h3><div><p>{e(b)}</p><p><b>The fix:</b> {e(c)}</p></div></div>' for a, b, c in s['leaks']) + f'<h2>What to be careful with</h2><p>{s["care"]}</p><h2>Where to start</h2><p>Take the <a href="/?k={s["kind"]}#top">free leak check</a>. It already knows your type of business, so the questions and the demos use your kind of customer, prices and messages. You get a list in order, with the one closest to a sale first.</p>'
        sc = [{"@type": "Service", "name": s['title'], "serviceType": "Business leak check and fixes", "description": s['desc'], "url": BASE + p, "provider": {"@id": BASE + "/#org"}, "areaServed": {"@type": "Country", "name": "United Kingdom"}, "audience": {"@type": "BusinessAudience", "name": s['name']}}]
        write(p, article(p, [('Who it’s for', '/for/'), (s['name'], '')], s['title'], s['desc'], s['answer'], body, s['faqs'], G, sc, kind=s['kind'], ask_title='Find out where yours leaks', aside=related([(f'/{x}/', svc[x]['name'], svc[x]['desc'].split('. ')[0] + '.') for x in sv] + [(f'/guides/{g["slug"]}/', g['short'], 'What it costs you, and what we set up.') for g in TRADE if g.get('kind') == s['kind']], 'What we’d fix'))); urls.append((p, '0.9'))
    # Prices
    p = '/pricing/'; home_to = lambda h: f'/{h}/'
    body = ('<h2 style="margin-top:0">What you’re paying for</h2>' + pricing.card() + '<h2>What each fix includes</h2><p>Pick the one that’s costing you most, or let us tell you which it is.</p>'
            + ''.join(f'<div class="leakrow"><h3>{e(n)}</h3><div>{pricing.li(xs)}<p><a href="{home_to(h)}">More about this</a></p></div></div>' for n, h, xs in pricing.FIXES_INCLUDE)
            + '<h2>What isn’t included</h2><p>If any of these apply to you, we’ll tell you the cost before you agree to anything.</p><ul>' + ''.join(f'<li>{x}</li>' for x in pricing.EXTRAS) + '</ul>'
            + f'<h2>How to get your exact price</h2><ol><li>Leave an email address or mobile number below.</li><li>Tell us where to look: your website, Instagram or Facebook page.</li><li>We look at your business and send you a fixed price within one working day.</li></ol>')
    sc = [{"@type": "Service", "name": "Business leak fixes", "description": "One fix for a small business, set up and kept running.", "url": BASE + p, "provider": {"@id": BASE + "/#org"}, "areaServed": {"@type": "Country", "name": "United Kingdom"}, "offers": {**pricing.OFFER, "url": BASE + p}}]
    write(p, article(p, [('Prices', '')], 'What it costs, and what you get', f'One fix starts at {FROM}. See exactly what the setup and the monthly fee include, what each fix does and what costs extra.', f'One fix starts at {FROM} to keep it running. The check is free. You get your exact price in writing first, and nothing starts until you’ve agreed it.', body, pricing.PRICE_FAQ, G, sc, label='In short', sell=True, sell_label='Get my fixed price', aside=related([('/#top', 'Take the free check', 'Eight questions. You get your leaks in order.'), ('/missed-enquiry-calculator/', 'Missed enquiry calculator', 'See what unanswered enquiries cost you.'), ('/guides/', 'Common problems', 'Find the one that sounds like you.')], 'Not sure which fix you need?'))); urls.append((p, '0.9'))
    # Lists
    def listing(p, trail, title, desc, lede, items, extra=''):
        write(p, head(p, title, desc, [crumbs([('Home', '/'), (trail, p)]), {"@type": "CollectionPage", "url": BASE + p, "name": title, "isPartOf": {"@id": BASE + "/#site"}}], kind='website') + f'<body>{header(p)}<main id="main"><section class="top2" id="top" data-nobar><div class="wrap">{crumb([("Home", "/"), (trail, "")])}<h1>{e(title)}</h1><p class="lede">{lede}</p>{links(items, True)}{extra}</div></section>{ask()}</main>' + FT(G)); urls.append((p, '0.7'))
    listing('/guides/', 'Common problems', 'Which of these is costing you money?', 'Slow replies, quiet quotes, no-shows, one-time customers or nobody finding you. See what each problem costs a small business, and what we set up to fix it.', 'Pick the one that sounds like your business. You’ll see what it costs and what we’d set up to fix it.', [(f'/guides/{g["slug"]}/', g['title'], g['desc'].split('? ', 1)[-1].split('. ')[0].rstrip('.') + '.') for g in G] + [('/missed-enquiry-calculator/', 'Missed enquiry calculator', 'Work out what unanswered enquiries cost you.')])
    listing('/for/', 'Who it’s for', 'Where does your kind of business leak?', 'Where clinics, salons, tattoo studios, trades, venues, professional firms and shops lose customers, and how to fix each one.', 'Every trade loses customers in a different place. Pick yours.', [(f'/for/{s["slug"]}/', s['name'], LINES[s['kind']]) for s in SECTORS])
    # Calculator
    p = '/missed-enquiry-calculator/'; faqs = [('How do I work out how much missed enquiries cost?', 'Multiply the enquiries you miss in a month by the share that would normally book, then by what a typical booking is worth. Ten missed enquiries, three in ten booking and £100 each comes to £300 a month.'), ('What counts as a missed enquiry?', 'Any call, message, form or comment that got no answer, or an answer so late that the person had already gone elsewhere.'), ('What booking rate should I use?', 'Use your own. Count last month’s enquiries and how many booked. If you don’t know, try 20% and 40% to see a range.')]
    body = '''<h2 style="margin-top:0">Put your numbers in</h2>
<div class="calc" id="calc"><label for="mQuiet">Missed enquiries a month<input id="mQuiet" type="number" inputmode="numeric" min="0" max="99999" value="10"></label><label for="mRate">How many usually book, in %<input id="mRate" type="number" inputmode="numeric" min="0" max="100" value="30"></label><label for="mVal">Typical booking, in pounds<input id="mVal" type="number" inputmode="decimal" min="0" max="9999999" value="100"></label><div class="sum" id="mSum" aria-live="polite">£300 a month</div><p class="small" id="mYear">£3,600 a year. 10 missed enquiries × 30% × £100.</p><p id="mBack">If you won back just one in four of those bookings, that would be £900 a year.</p></div>
<p class="small">The starting numbers are an example. Nothing you type here is saved or sent.</p>
<h2>How the sum works</h2><p>Missed enquiries × share that book × value of a booking = money lost each month.</p>
<table class="stack"><thead><tr><th>Example</th><th>Sum</th><th>A month</th></tr></thead><tbody><tr><td>Salon missing 12 messages</td><td>12 × 40% × £60</td><td>£288</td></tr><tr><td>Plumber missing 8 calls</td><td>8 × 30% × £250</td><td>£600</td></tr><tr><td>Clinic missing 10 enquiries</td><td>10 × 20% × £400</td><td>£800</td></tr><tr><td>Venue missing 3 viewings</td><td>3 × 25% × £5,000</td><td>£3,750</td></tr></tbody></table>
<h2>What the sum leaves out</h2><ul><li><strong>Repeat visits.</strong> A customer who comes back four times a year is worth four bookings, so the real figure is often higher.</li><li><strong>Costs.</strong> This is money coming in, not profit. Take off what the work costs you.</li><li><strong>People who'd never have booked.</strong> That's why the booking rate matters. Be honest with it.</li></ul>
<h2>How we win it back</h2><p>We set up <a href="/ai-receptionist/">a front desk</a> that answers in seconds, day or night, and <a href="/guides/follow-up-a-quote/">follow-ups</a> that chase the people who go quiet. You agree one fixed price first, so you can compare it with the number above.</p>'''
    sc = [{"@type": "WebApplication", "name": "Missed enquiry calculator", "url": BASE + p, "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "GBP"}, "provider": {"@id": BASE + "/#org"}}]
    write(p, article(p, [('Missed enquiry calculator', '')], 'How much are missed enquiries costing your business?', 'Free calculator: work out what missed calls, messages and unanswered enquiries cost your business each month, with the formula and worked examples.', 'Multiply the enquiries you miss each month by the share that usually book, then by what a booking is worth. Ten missed enquiries, three in ten booking and £100 each is £300 a month, or £3,600 a year.', body, faqs, G, sc, aside=related([(f'/guides/{g["slug"]}/', g['short'], g['desc'].split('. ')[0].rstrip('.') + '.') for g in (GENERAL[3], GENERAL[4], GENERAL[0])], 'Win it back'))); urls.append((p, '0.9'))
    # Plain pages
    def plain(p, title, desc, body, pr, noindex=False, schema=None, scripts=('lead',), ft=True):
        write(p, head(p, title, desc, None if noindex else [crumbs([('Home', '/'), (title, p)])] + (schema or []), noindex=noindex, kind='website') + f'<body>{header(p) if ft else ""}<main id="main"><section class="prose" style="background:var(--bg)"><div class="wrap">{crumb([("Home", "/"), (title, "")]) if ft else ""}<h1 style="margin-bottom:26px">{e(title)}</h1>{stack(curl(body))}</div></section></main>' + (FT(G, scripts, False) if ft else ''.join(f'<script src="/assets/{s}.js?v={V}" defer></script>' for s in scripts) + '</body></html>'))
        if pr: urls.append((p, pr))
    plain('/about/', 'About AiEngineered', 'AiEngineered is a small UK business that finds where other businesses lose customers, then fixes it. How we work and what we won’t do.', f'''<p class="lede">AiEngineered is a small UK business. We find where other businesses lose customers and money, then fix it.</p>
<h2>Why we start with the leak</h2><p>Most web designers start with a website. Most marketers start with adverts. We start by asking what happens to the people who already contact you, because that's usually the cheapest place to earn more.</p>
<h2>How we work</h2><ul><li>We follow a customer from finding you to coming back, and write down what happens at each step.</li><li>We fix the leak closest to a sale first, at one fixed price agreed in writing.</li><li>We keep it running and show you what it caught, if you want us to.</li></ul>
<h2>New, and open about it</h2><p>We're a new business, so you won't find a wall of reviews here. You can test us instead. This site runs on what we sell: <a href="/#top">take the check</a>, leave an email address and time the reply.</p>
<h2>What we won't do</h2><ul><li>Promise you first place on Google.</li><li>Guess at how much money you're losing. We use your numbers or none.</li><li>Pretend an automatic reply is a person.</li></ul>
<h2>The business</h2><p>Email <a href="mailto:{EMAIL}">{EMAIL}</a>. The legal details are on the <a href="/business-details/">business details</a> page.</p>''', '0.5', schema=[{"@type": "AboutPage", "url": BASE + "/about/", "about": {"@id": BASE + "/#org"}}])
    plain('/contact/', 'Contact AiEngineered', 'Ask AiEngineered a question. You get an instant reply, and a person answers within one working day.', f'''<p class="lede">You get a reply in seconds, and a person answers within one working day.</p>
<form class="lead" id="contact-form" novalidate style="max-width:640px;margin-top:30px"><div class="pair"><label for="cf-name">Your name<input id="cf-name" autocomplete="name" maxlength="80"></label><label for="cf-business">Business name, if you have one<input id="cf-business" autocomplete="organization" maxlength="120"></label></div><label for="cf-email">Email or mobile number<input id="cf-email" autocomplete="email" autocapitalize="none" maxlength="200"></label><label for="cf-message">Message<textarea id="cf-message" maxlength="2000"></textarea></label><label class="hp" aria-hidden="true">Leave this empty<input id="cf-hp" tabindex="-1" autocomplete="off"></label><div class="err" id="cf-err" role="alert"></div><button class="btn" type="submit">Send message</button><p class="small">We use your details to answer you. <a href="/privacy/">Privacy</a></p></form>
<h2>Other ways</h2><ul><li>Email <a href="mailto:{EMAIL}">{EMAIL}</a>.</li><li>Use the Ask button at the top of any page. It answers common questions straight away.</li></ul>''', '0.6', schema=[{"@type": "ContactPage", "url": BASE + "/contact/", "about": {"@id": BASE + "/#org"}}])
    plain('/privacy/', 'Privacy notice', 'How AiEngineered collects, uses and deletes personal information, who helps us process it, and how to ask for yours.', f'''<p>Last updated {TODAY_LONG}. This notice explains how AiEngineered, a trading name of {OWNER}, sole trader, United Kingdom, handles personal information. Contact us at <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
<h2>When you take the leak check or contact us</h2><p>We collect what you type in: your email address or mobile number, your answers, any message, and anything you add about your business. We also record which page you first landed on and which website sent you.</p>
<ul><li>We use it to reply, send your leak list, check your business and follow up at most twice about your enquiry. If you ask for a reminder, we send that too.</li><li>We rely on your request for the replies, and on our legitimate interest in following them up. You can object at any time.</li><li>Every message has a way to stop.</li><li>We delete it 12 months after we last hear from you, unless you become a client.</li></ul>
<h2>When you buy from us</h2><p>We keep your name, contact details, business details and what we set up for you, while you're a client and for up to six years afterwards for our accounts. Stripe handles card payments and keeps your card so we can take the second half and the monthly fee you agreed to. We only see the last four digits.</p>
<h2>When you use a form we built for a client</h2><p>If you send a request to a business through something we built, your details go to that business, which decides how to use them. We act on its behalf.</p>
<h2>Visiting this website</h2><p>We don't use advertising or tracking cookies. We count how many times pages are opened, which site or link visitors came from and how far people get in the check, without recording who they are. Your last check is kept in your own browser. Fonts load from Google Fonts, which receives your IP address to deliver them, and our hosting provider keeps basic logs for security.</p>
<h2>Who helps us</h2><p>We use Vercel for hosting, Supabase for our database, Resend to send email, Cloudflare and Google to receive it, and Stripe for payments. Some of them process information outside the UK under recognised safeguards. We don't sell your details or share them for anyone else's marketing.</p>
<h2>Your rights</h2><p>You can ask to see, correct, move or delete your information, or object to how we use it. Email us and we'll reply within one month. You can also complain to the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner's Office</a>.</p>''', None, noindex=True)
    plain('/business-details/', 'Business details', 'The legal details of AiEngineered: who runs it, where it is based and how to contact it.', f'''<p>AiEngineered is a trading name of {OWNER}, a sole trader in the United Kingdom.</p><p>{'Business address: ' + e(ADDRESS) if ADDRESS else f'Business address: email <a href="mailto:{EMAIL}">{EMAIL}</a> and we’ll send it to you.'}</p><p>Email: <a href="mailto:{EMAIL}">{EMAIL}</a></p><p>See also the <a href="/privacy/">privacy notice</a>. Our work is covered by the written agreement you get with your price.</p>''', None, noindex=True)
    plain('/accessibility/', 'Accessibility', 'How accessible this website is and what to do if something doesn’t work for you.', f'''<p>We aim for this site to meet WCAG 2.2 level AA. It works with a keyboard, a screen reader and large text, and the moving pipe stays still if your device is set to reduce motion. Everything the pipe shows is also written out in the leak list.</p><p>If something doesn't work for you, email <a href="mailto:{EMAIL}">{EMAIL}</a> and we'll do the check with you by email instead.</p>''', '0.2')
    plain('/stop/', 'Stop messages', 'Stop messages from AiEngineered.', '<p class="lede" id="stopT">Press the button and we won’t send you any more follow-ups or reminders.</p><button class="btn" type="button" id="stopB" style="margin-top:24px">Stop messages</button>', None, noindex=True, scripts=('lead', 'stop'))
    write('/desk/', open(os.path.join(os.path.dirname(__file__), 'desk.html'), encoding='utf8').read().replace('{{V}}', V))
    return urls, G
