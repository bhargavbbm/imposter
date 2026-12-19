"""Installs the service worker, goes offline, reloads, then plays the app's offline paths: screens, library and licence texts."""
import os, re, sys, tempfile
from playwright.sync_api import sync_playwright, expect

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='allow')
    ctx.route('https://api.github.com/**', lambda r: r.abort())
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.evaluate('navigator.serviceWorker.ready.then(() => true)')
    page.reload()
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    cached = page.evaluate("caches.keys().then(async ks => { const c = await caches.open(ks.find(k => k.startsWith('imposter-'))); return (await c.keys()).length })")
    print('service worker active, files cached:', cached)

    ctx.set_offline(True)
    page.reload()
    page.get_by_role('button', name='Look around first').click()
    nav = page.get_by_role('navigation', name='Main')
    nav.get_by_role('button', name=re.compile('Words')).click()
    page.get_by_role('radio', name='Built-in').click()
    expect(page.get_by_text('Entertainment').first).to_be_visible()
    page.get_by_text('Entertainment').first.click()
    expect(page.get_by_text(re.compile('Bollywood', re.I)).first).to_be_visible()
    nav.get_by_role('button', name=re.compile('Settings')).click()
    page.get_by_role('button', name=re.compile('About Imposter')).click()
    expect(page.get_by_text('Web version')).to_be_visible()
    for title, needle in [('Third-party notices', 'Preact'), ('Name, logo and branding', 'All rights reserved'), ('Imposter licence', 'MIT License')]:
        page.get_by_role('button', name=re.compile(title)).click()
        expect(page.get_by_role('dialog', name=title).locator('pre')).to_contain_text(needle)
        page.keyboard.press('Escape')
        expect(page.get_by_role('dialog')).to_be_hidden()
    page.get_by_role('button', name='Check for updates').click()
    expect(page.get_by_text('You’re offline.', exact=False)).to_be_visible()
    print('offline: app, library, About and licence texts work; update check reports offline')
    b.close()
print('errors:', errors)
sys.exit(1 if errors else 0)
