"""Mithila section, adding your own words to a built-in category, the Spread roles rule, and an Undercover game on Mithila words."""
import os, re, sys, tempfile, time
from playwright.sync_api import sync_playwright, expect

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = os.environ.get('OUT', os.path.join(tempfile.gettempdir(), 'imposter-e2e-words'))
os.makedirs(OUT, exist_ok=True)
errors = []

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='light')
    ctx.route('https://api.github.com/**', lambda r: r.abort())
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and 'api.github.com' not in (m.location or {}).get('url', '') + m.text and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.get_by_role('button', name='Look around first').click()
    nav = page.get_by_role('navigation', name='Main')

    # 1. Mithila is in the built-in library with six subcategories
    nav.get_by_role('button', name=re.compile('Words')).click()
    page.get_by_role('radio', name='Built-in').click()
    expect(page.get_by_text('100', exact=True)).to_be_visible()
    page.get_by_role('button', name=re.compile('Mithila 6 subcategories')).click()
    for name in ['Mithila festivals', 'Maithili food', 'Mithila traditions', 'Mithila art and craft', 'Mithila places', 'Mithila people and legends']:
        expect(page.get_by_role('button', name=re.compile(name))).to_be_visible()
    page.screenshot(path=f'{OUT}/mithila-list.png')
    page.get_by_role('button', name=re.compile('Maithili food')).click()
    sheet = page.get_by_role('dialog')
    expect(sheet.get_by_text('Thekua', exact=True).first).to_be_visible()
    expect(sheet.get_by_text(re.compile('Add your own words and pairs to Maithili food'))).to_be_visible()
    page.screenshot(path=f'{OUT}/mithila-food-sheet.png')
    print('Mithila: 6 subcategories, food sheet shows words and the add-your-words card')

    # 2. Add your own words to the built-in Maithili food category
    sheet.get_by_role('button', name='Add', exact=True).click()
    expect(page.get_by_text(re.compile('join the built-in Maithili food category'))).to_be_visible()
    box = page.get_by_placeholder(re.compile('word', re.I)).first
    for w in ['Sel roti', 'Gulgula']:
        box.fill(w)
        box.press('Enter')
        time.sleep(0.2)
    expect(page.get_by_text('Gulgula', exact=True)).to_be_visible()
    page.screenshot(path=f'{OUT}/addition.png', full_page=True)
    page.get_by_role('button', name='Back').click()
    page.get_by_role('radio', name='My words').click()
    expect(page.get_by_text('Added to built-in categories')).to_be_visible()
    expect(page.get_by_role('button', name=re.compile('Maithili food.*2 words'))).to_be_visible()
    page.get_by_role('radio', name='Built-in').click()
    page.get_by_role('button', name=re.compile('Mithila 6 subcategories')).click()
    page.get_by_role('button', name=re.compile('Maithili food')).click()
    expect(page.get_by_role('dialog').get_by_text('2 words and 0 pairs added on this device')).to_be_visible()
    page.keyboard.press('Escape')
    print('additions: saved, listed under "Added to built-in categories", counted on the built-in sheet')

    # 3. Setup: additions are not a separate category; Mithila can be chosen; Spread roles is on
    nav.get_by_role('button', name=re.compile('Play')).click()
    page.get_by_role('button', name='Set up', exact=True).click()
    page.get_by_role('radio', name=re.compile('Undercover')).click()
    page.get_by_role('button', name=re.compile(r'^Categories')).click()
    page.get_by_role('button', name='Clear').click()
    page.get_by_role('button', name='Select all Mithila').click()
    expect(page.get_by_text('Sel roti')).to_have_count(0)
    page.get_by_role('button', name=re.compile('Use 6 categories')).click()
    page.get_by_role('button', name=re.compile(r'^Rules')).click()
    expect(page.get_by_role('switch', name=re.compile('Spread roles around'))).to_be_checked()
    page.get_by_role('button', name='Back').click()
    print('setup: Mithila selected (6), additions not listed separately, Spread roles on by default')

    # 4. Undercover on Mithila words: civilians share one word, the undercover gets a different but close one
    page.get_by_role('button', name=re.compile(r'^Players')).click()
    page.get_by_role('button', name=re.compile('Quick fill')).click()
    page.get_by_role('button', name='6', exact=True).click()
    page.get_by_role('button', name='Back').click()
    page.get_by_role('button', name=re.compile('Start with')).click()
    words = []
    for i in range(6):
        page.get_by_role('button', name=re.compile('show my word')).click()
        card = page.get_by_role('button', name='Press and hold')
        bb = card.bounding_box()
        page.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
        page.mouse.down()
        time.sleep(0.5)
        text = page.inner_text('main')
        page.mouse.up()
        if 'Your word' in text:
            words.append(text.split('Your word')[1].strip().split('\n')[0])
        page.get_by_role('button', name=re.compile('Got it')).click()
        time.sleep(0.15)
    print('undercover words seen:', words)
    assert len(words) == 5 and len(set(words)) == 2, words
    b.close()

print('errors:', errors)
sys.exit(1 if errors else 0)
