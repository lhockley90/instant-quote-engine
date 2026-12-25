# AiEngineered website source (aiengineered.co.uk)

Plain static HTML, so search engines and AI crawlers read every word.

- `leak/`: the whole site. `site_pages.py` builds it, `shell.py` is the header, footer and structured data, `problems.py`, `sectors.py`, `services.py` and `pricing.py` hold the words, `desk.html` is the private lead desk.
- `build.py`: runs the build and writes sitemap.xml, robots.txt, llms.txt, vercel.json and the redirects from the retired quote calculator.
- Search titles: pass `seo=` to `head()`, `article()` or `listing()` when the Google title should differ from the heading on the page.
- `static/`: styles, scripts, icons and share image. `lead.js` runs on every page, `home.js` on the home page.
- `share.py`: draws the picture shown when a page is shared, one for each page, into `static/share/`. Run it after `build.py` when a page is added or its heading changes, then build again.
- `dates.json`: the day each page's words last changed. The build keeps it up to date, so "Updated" dates and the sitemap only move when the words do. Commit it.
- Logo: `static/aiengineered-logo.svg` is the header, `aiengineered-logo.png` is the square one Google reads, `favicon.*` and `icon-*` are the tab and phone icons. Colours come from the logo and live at the top of `static/assets/shell.css`.
- Social pages: add their addresses to `SOCIAL` in `leak/shell.py` once they exist.
- `backend/leads/`: a copy of the Supabase function that saves leads, replies, follows up and sends alerts. Addresses, phone numbers and keys live in the database and function secrets, never here.

Rebuild after changes:

    cd _src && REDIRECT_VERCEL_HOST=1 python3 build.py && cp -r out/. ..

The business address is a home address, so it is never stored in plain text: `ADDRESS_HIDDEN` in `leak/shell.py` holds it reversed and base64-encoded, and the business details page (noindexed) only writes it out when a visitor presses "Show the address". Leave `BUSINESS_ADDRESS` unset. Raise `V` in `leak/shell.py` when a style or script changes, so browsers fetch the new one.
