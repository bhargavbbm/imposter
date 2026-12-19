"""About screen, update check (with GitHub's API mocked), licence viewer, Back handling, backup and restore."""
import json, os, re, sys, tempfile
from playwright.sync_api import sync_playwright, expect

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = os.environ.get('OUT', os.path.join(tempfile.gettempdir(), 'imposter-e2e-about'))
os.makedirs(OUT, exist_ok=True)
API = 'https://api.github.com/repos/bhargavbbm/imposter/releases/latest'
DL = 'https://github.com/bhargavbbm/imposter/releases/download'
CORS = {'access-control-allow-origin': '*', 'access-control-expose-headers': 'x-ratelimit-remaining, x-ratelimit-reset, retry-after', 'content-type': 'application/json'}


def release(tag, **extra):
    v = tag.lstrip('v')
    body = {
        'tag_name': tag, 'name': f'Imposter {tag}', 'draft': False, 'prerelease': False,
        'html_url': f'https://github.com/bhargavbbm/imposter/releases/tag/{tag}',
        'body': '## Summary\nSmoother reveals and a new About page.\n\n## Fixes\n- Back button',
        'assets': [{'name': f'Imposter-v{v}.apk', 'state': 'uploaded', 'size': 4_200_000, 'browser_download_url': f'{DL}/{tag}/Imposter-v{v}.apk'}],
    }
    body.update(extra)
    return body


errors, hits = [], []
mock = {'status': 200, 'body': release('v1.0.2'), 'headers': {}}


def handle(route):
    hits.append(route.request.url)
    assert 'authorization' not in {k.lower() for k in route.request.headers}, 'update check must not send credentials'
    route.fulfill(status=mock['status'], headers={**CORS, **mock['headers']}, body=json.dumps(mock['body']))


def fresh_about(page, clear=True):
    if clear:
        page.evaluate("localStorage.removeItem('imposter.updates.v1')")
    page.goto(URL)
    page.get_by_role('navigation', name='Main').get_by_role('button', name=re.compile('Settings')).click()
    page.get_by_role('button', name=re.compile('About Imposter')).click()
    expect(page.get_by_role('heading', name='About')).to_be_visible()


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, accept_downloads=True)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    # The mocked API answers 403/404 on purpose; the browser logs those as failed loads.
    page.on('console', lambda m: m.type == 'error' and 'api.github.com' not in (m.location or {}).get('url', '') + m.text and errors.append(m.text))
    # Nothing may reach GitHub: pages opened on github.com (such as the APK download) get a local stub.
    # Registered first, so the API mock below takes precedence for the releases API.
    ctx.route(re.compile(r'https://([a-z0-9-]+\.)?github(usercontent|assets)?\.com/.*'), lambda r: r.fulfill(status=200, content_type='text/plain', body='stub'))
    ctx.route(API, handle)

    page.goto(URL)
    page.get_by_role('button', name='Look around first').click()

    # 1. Newer release: details, version, summary, official download
    fresh_about(page)
    expect(page.get_by_text('Web version 1.0.0')).to_be_visible()
    expect(page.get_by_text('Created by Bhargav Bhushan Mishra')).to_be_visible()
    expect(page.get_by_text('A newer Android release is available')).to_be_visible()
    expect(page.get_by_text('Version 1.0.2', exact=True)).to_be_visible()
    expect(page.get_by_text('Smoother reveals and a new About page.')).to_be_visible()
    expect(page.get_by_role('button', name='Download update')).to_be_visible()
    expect(page.get_by_text(re.compile('Downloads Imposter-v1.0.2.apk from the official releases'))).to_be_visible()
    page.screenshot(path=f'{OUT}/about-update.png', full_page=True)
    print('newer release: shown;', len(hits), 'request(s)')

    # Download opens the exact APK URL in a new tab, never in the app
    with ctx.expect_page() as popup:
        page.get_by_role('button', name='Download update').click()
    opened = popup.value
    print('download opens:', opened.url)
    assert opened.url == f'{DL}/v1.0.2/Imposter-v1.0.2.apk', opened.url
    opened.close()

    # 2. Throttled: reopening About within the hour doesn't ask again
    n = len(hits)
    fresh_about(page, clear=False)
    assert len(hits) == n, 'About should not re-check within an hour'
    print('reopen within the hour: no new request')

    # 3. Same version, older, pre-release, no release, rate limit, malformed tag, offline
    cases = [
        ('same version', 200, release('v1.0.0'), {}, 'This is the latest version (1.0.0).'),
        ('older', 200, release('v0.9.0'), {}, 'This is the latest version (0.9.0).'),
        ('pre-release', 200, release('v2.0.0', prerelease=True), {}, 'No stable release has been published yet.'),
        ('no release', 404, {'message': 'Not Found'}, {}, 'No stable release has been published yet.'),
        ('rate limit', 403, {'message': 'API rate limit exceeded'}, {'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '9999999999'}, 'GitHub is limiting update checks'),
        ('malformed tag', 200, release('nightly-build'), {}, 'version number Imposter couldn’t read'),
        ('missing APK', 200, release('v1.0.2', assets=[]), {}, 'No installable APK is attached to this release yet.'),
    ]
    for name, status, body, headers, text in cases:
        mock.update(status=status, body=body, headers=headers)
        fresh_about(page)
        page.get_by_role('button', name='Check for updates').click()
        expect(page.get_by_text(text, exact=False).first).to_be_visible()
        print(f'{name}: ok')
    # a rate-limited answer is respected: "Check for updates" doesn't ask GitHub again before the reset time
    mock.update(status=403, body={'message': 'API rate limit exceeded'}, headers={'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '9999999999'})
    fresh_about(page)
    page.get_by_role('button', name='Check for updates').click()
    n = len(hits)
    page.get_by_role('button', name='Check for updates').click()
    page.wait_for_timeout(300)
    assert len(hits) == n, 'must not retry while rate-limited'
    print('rate limit respected')

    mock.update(status=200, body=release('v1.0.2'), headers={})
    fresh_about(page)
    ctx.set_offline(True)
    page.get_by_role('button', name='Check for updates').click()
    expect(page.get_by_text('You’re offline.', exact=False)).to_be_visible()
    ctx.set_offline(False)
    print('offline: ok')

    # 4. Automatic checks off: opening About sends nothing
    page.get_by_role('switch', name=re.compile('Check automatically')).uncheck(force=True)
    n = len(hits)
    fresh_about(page)
    page.wait_for_timeout(500)
    assert len(hits) == n, 'auto check is off'
    expect(page.get_by_text('Not checked yet.')).to_be_visible()
    page.get_by_role('switch', name=re.compile('Check automatically')).check(force=True)
    print('auto checks off: no request')

    # 5. Licence texts open inside the app, offline-capable, and Back closes the sheet first
    for title, needle in [('Imposter licence', 'Permission is hereby granted'), ('Name, logo and branding', 'All rights reserved for the Imposter name'),
                          ('Third-party notices', 'Copyright (c) 2015-present Jason Miller'), ('Anek font licence', 'SIL OPEN FONT LICENSE'), ('Apache License 2.0', 'Apache License')]:
        page.get_by_role('button', name=re.compile(title)).click()
        sheet = page.get_by_role('dialog', name=title)
        expect(sheet).to_be_visible()
        expect(sheet.locator('pre')).to_contain_text(needle)
        page.go_back()
        expect(sheet).to_be_hidden()
        expect(page.get_by_role('heading', name='About')).to_be_visible()
    print('licences: all open; browser Back closes the sheet and stays on About')
    page.get_by_role('button', name=re.compile('Third-party notices')).click()
    page.screenshot(path=f'{OUT}/about-notices.png')
    page.keyboard.press('Escape')
    expect(page.get_by_role('dialog')).to_be_hidden()
    page.go_back()
    expect(page.get_by_role('button', name=re.compile('About Imposter'))).to_be_visible()
    print('Back from About returns to Settings')

    # 6. Backup and restore in the browser
    with page.expect_download() as dl:
        page.get_by_role('button', name='Back up').click()
    saved = dl.value.path()
    data = json.load(open(saved))
    assert data['app'] == 'imposter' and 'players' in data, data.keys()
    expect(page.get_by_text('Backup download started.')).to_be_visible()
    print('backup: downloaded', dl.value.suggested_filename)

    def restore(content, name):
        path = os.path.join(OUT, name)
        with open(path, 'wb') as f:
            f.write(content)
        with page.expect_file_chooser() as fc:
            page.get_by_role('button', name='Restore').click()
        fc.value.set_files(path)

    games_before = page.get_by_text(re.compile(r'Storage on this device')).locator('..').inner_text()
    restore(b'{not json', 'broken.json')
    expect(page.get_by_text('That file is not valid JSON.', exact=False)).to_be_visible()
    restore(b'{"app":"something-else"}', 'other.json')
    expect(page.get_by_text('That file was not exported from Imposter.')).to_be_visible()
    restore(b' ' * 5_100_000, 'huge.json')
    expect(page.get_by_text('larger than 5 MB', exact=False)).to_be_visible()
    assert page.get_by_text(re.compile(r'Storage on this device')).locator('..').inner_text() == games_before, 'refused files must not change data'
    data['collections'] = [{'id': 'e2e-col', 'name': 'E2E words', 'emoji': '🧪', 'parentId': None, 'words': ['alpha', 'beta', 'gamma'], 'description': '', 'createdAt': 1, 'updatedAt': 1}]
    restore(json.dumps(data).encode(), 'good.json')
    expect(page.get_by_text(re.compile('Imported 1 collection')).first).to_be_visible()
    print('restore: invalid, foreign and oversized files refused without changes; valid backup merged')

    # 7. Back with a sheet open on another screen closes the sheet, not the screen
    page.get_by_role('navigation', name='Main').get_by_role('button', name=re.compile('Words')).click()
    page.get_by_role('button', name=re.compile('Import', re.I)).first.click()
    expect(page.get_by_role('dialog')).to_be_visible()
    page.go_back()
    expect(page.get_by_role('dialog')).to_be_hidden()
    expect(page.get_by_role('heading', name=re.compile('Library|Words', re.I)).first).to_be_visible()
    print('Library sheet: Back closes it')

    b.close()

print('errors:', errors)
sys.exit(1 if errors else 0)
