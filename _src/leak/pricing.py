"""The public price and what it covers. Change it here and every page, the chat and llms.txt follow. The full price list is private and isn't in this repo."""
SETUP, MONTHLY = 295, 39
FROM = f'£{SETUP}, then £{MONTHLY} a month'
SETUP_GETS = ['We look at your business and agree which fix to do first', 'It’s built for you, in your name and your wording', 'We connect it to the website or social media link you already have', 'You try it before any customer sees it', 'We put it live and check it works on a phone']
MONTHLY_GETS = ['Hosting and running what we built', 'Small changes to wording, prices and opening hours', 'Repairs if something stops working', 'A short report each month on what it caught', 'Help by email or message, answered within one working day']
EXTRAS = ['Text message costs, if you want texts sent', 'Card fees on deposits, charged by the payment provider', 'Your domain name, and software you already pay for', 'Adverts, if you choose to run any', 'New pages or features you ask for later, quoted first']
FIXES_INCLUDE = [
 ('Instant replies', 'ai-receptionist', ['Every website enquiry answered in seconds, day and night', 'Answers to your common questions, in wording you’ve approved', 'An alert when somebody needs a person', 'Everybody who gets in touch, in one list']),
 ('Quote follow-ups', 'guides/follow-up-a-quote', ['Up to three follow-ups for each quote, sent for you', 'An automatic stop when they reply, book or say no', 'A list of every quote that’s still open']),
 ('Booking and deposits', 'online-booking-deposits', ['A page where people pick a time that’s free', 'Card deposits paid into your own account', 'A confirmation, a reminder and a link to move the booking']),
 ('Price guide and enquiry form', 'guides/should-you-show-prices-on-your-website', ['Guide prices for your common jobs or treatments', 'One short form that works on any phone, with photos if you need them', 'Each enquiry sent straight to you']),
 ('Found on Google and AI search', 'google-and-ai-search', ['Your Google Business Profile set up or put right', 'Up to three pages, one for each main service', 'Your details matched wherever you’re listed']),
 ('Review requests', 'guides/get-more-google-reviews', ['A request to every customer after each job', 'One reminder, if you want it', 'Your reviews shown next to your booking button']),
 ('Bringing customers back', 'reviews-and-repeat-customers', ['A reminder when each customer is due', 'A message for people who’ve drifted away', 'A way to opt out of every message']),
]
PRICE_FAQ = [
 ('Why does it say “from”?', f'£{SETUP} is for one fix in a small business, such as a salon, a studio or a sole trader. Clinics, venues and firms usually cost more because there’s more to connect. You get your exact price in writing before anything starts, and it doesn’t change halfway through.'),
 ('When do I pay?', 'Half before we start. Once you’ve told us you’re happy, the other half and your first month come off the same card. After that it’s monthly. Nothing is taken in between.'),
 ('What if I need more than one fix?', 'Two fixes together cost less than buying them separately, and there’s a set price for everything. We’ll still start with the one that’s costing you most.'),
 ('What happens if I stop the monthly plan?', 'Give 30 days’ notice and it ends. The automatic parts switch off. Your domain, your content and your customer list stay yours.'),
 ('Is there a contract?', 'You agree the price and what’s included in writing, and there’s no long tie-in. The monthly plan runs until you give 30 days’ notice.'),
]
li = lambda xs: '<ul class="gets">' + ''.join(f'<li>{x}</li>' for x in xs) + '</ul>'
def card():
    return f'''<div class="cost"><div><p class="from">One fix, from</p><p class="big">£{SETUP}</p><p class="once">once, to set it up</p>{li(SETUP_GETS)}</div>
<div><p class="from">Then</p><p class="big">£{MONTHLY} a month</p><p class="once">to keep it running</p>{li(MONTHLY_GETS)}</div></div>'''
OFFER = {"@type": "Offer", "priceCurrency": "GBP", "availability": "https://schema.org/InStock", "priceSpecification": [
    {"@type": "UnitPriceSpecification", "name": "Setup, one fix", "minPrice": SETUP, "priceCurrency": "GBP"},
    {"@type": "UnitPriceSpecification", "name": "Monthly plan", "minPrice": MONTHLY, "priceCurrency": "GBP", "referenceQuantity": {"@type": "QuantitativeValue", "value": 1, "unitCode": "MON"}}]}
