#!/usr/bin/env python3
"""Draws the picture people see when a page is shared on WhatsApp, Facebook, LinkedIn or X: one for each page, named after its address.
Needs Playwright. Run after build.py when a page is added or its heading changes, then build again."""
import html, os, re, sys
from playwright.sync_api import sync_playwright
OUT, TO = 'out', 'static/share'
LOGO = open('static/aiengineered-logo.svg').read()
MARK = open('static/favicon.svg').read()
MARK = re.sub(r'<rect x="540"[^>]*fill="url\(#ibg\)"/>', '', MARK).replace(' clip-path="url(#ic)"', '').replace('viewBox="540 -14 610 610"', 'viewBox="470 120 740 345"')
MARK = re.sub(r'(id="|url\(#)i', r'\1z', MARK)      # its own gradient names, so the two drawings don't clash
CSS = '''*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(900px 640px at 88% 46%,#12305f 0,#0a1630 42%,#050912 78%);color:#f1f5ff;font-family:Inter,Arial,sans-serif;position:relative}
.big{position:absolute;right:-150px;top:120px;width:840px;opacity:.2}.big svg{width:100%;display:block}
.in{position:absolute;inset:60px 70px;display:flex;flex-direction:column}.logo svg{height:50px;width:auto;display:block}
h1{font-weight:700;letter-spacing:-.028em;line-height:1.08;margin:auto 0;max-width:1010px;text-wrap:balance}
p{font-size:28px;color:#aebbd6;font-weight:500}b{color:#7fd6ff;font-weight:600}'''
def page(t):
    n = len(t); size = 84 if n < 40 else 74 if n < 56 else 64 if n < 74 else 57
    return f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><div class="big">{MARK}</div><div class="in"><div class="logo">{LOGO}</div><h1 style="font-size:{size}px">{html.escape(t)}</h1><p>Free one-minute check at <b>aiengineered.co.uk</b></p></div>'
def main():
    os.makedirs(TO, exist_ok=True); todo = []
    for d, _, fs in os.walk(OUT):
        if 'index.html' not in fs: continue
        h = open(os.path.join(d, 'index.html'), encoding='utf-8').read(); m = re.search(r'og:image" content="[^"]*/share/([^"]+)"', h)
        if m: todo.append((m.group(1), html.unescape(re.sub('<[^>]+>', '', re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S).group(1)))))
    only = set(sys.argv[1:])
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page(viewport={'width': 1200, 'height': 630})
        for name, t in sorted(todo):
            if only and name not in only: continue
            g.set_content(page(t)); g.screenshot(path=f'{TO}/{name}', type='jpeg', quality=86)
            if name == 'home.jpg': g.screenshot(path='static/og.png')      # the old address, for links shared before December 2026
        b.close()
    print(len(todo), 'share images')
if __name__ == '__main__': main()
