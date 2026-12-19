# AiEngineered website source (aiengineered.co.uk)

Plain static HTML, so search engines and AI crawlers read every word.

- `leak/`: the main site. `site_pages.py` builds it, `shell.py` is the header, footer and structured data, `guides_new.py`, `sectors.py` and `services.py` hold the words, `desk.html` is the private lead desk.
- `data.py`, `guides.py`, `build.py`: the instant quote calculator pages, plus sitemap.xml, robots.txt, llms.txt and vercel.json.
- `static/`: styles, scripts, icons and share image. `lead.js` runs on every page, `home.js` on the home page.
- `backend/leads/`: a copy of the Supabase function that saves leads, replies, follows up and sends alerts. Addresses, phone numbers and keys live in the database and function secrets, never here.

Rebuild after changes:

    cd _src && BUSINESS_ADDRESS="..." REDIRECT_VERCEL_HOST=1 python3 build.py && cp -r out/. ..

`BUSINESS_ADDRESS` fills in the business details page. Raise `V` in `leak/shell.py` when a style or script changes, so browsers fetch the new one.
