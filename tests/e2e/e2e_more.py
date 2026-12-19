"""Second walkthrough: custom words, tap reveal, group vote, Mr. White guess, resume after reload,
groups, stats, history, settings, light theme and desktop layout."""
import sys, time, re, os, tempfile
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = os.environ.get('OUT', os.path.join(tempfile.gettempdir(), 'imposter-e2e-more'))
os.makedirs(OUT, exist_ok=True)
errors = []

def shot(page, name, full=False):
    page.screenshot(path=f'{OUT}/{name}.png', full_page=full)

def btn(page, name, exact=False):
    if exact:
        return page.get_by_role('button', name=name, exact=True)
    return page.get_by_role('button', name=re.compile(re.escape(name)) if isinstance(name, str) else name)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='light')
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('text=Look around first')
    btn(page, 'Look around first').click()
    time.sleep(0.8)
    shot(page, '01-home-light', full=True)

    # Settings: tap reveal style
    btn(page, 'Settings').last.click()
    time.sleep(0.6)
    page.get_by_role('radio', name='Tap to show').click()
    shot(page, '02-settings', full=True)

    # Library: create a collection with words
    btn(page, 'Words').last.click()
    time.sleep(0.5)
    shot(page, '03-library-empty')
    btn(page, 'New collection').first.click()
    page.get_by_placeholder('Our college').fill('Our professors')
    btn(page, 'Create', exact=True).click()
    time.sleep(0.5)
    page.get_by_placeholder('Add a word or name').fill('Sharma Sir')
    page.get_by_role('button', name='Add word').click()
    btn(page, 'Paste a list').click()
    page.locator('textarea').fill('Gupta Madam\nRao Sir, Khan Sir\nThe canteen uncle\nsharma sir')
    page.get_by_role('button', name=re.compile(r'^Add \d+ word')).click()
    time.sleep(0.4)
    btn(page, 'New pair').click()
    time.sleep(0.3)
    page.get_by_placeholder('Tea').fill('Viva voce')
    page.get_by_placeholder('Coffee').fill('Surprise test')
    page.get_by_role('button', name='Tricky').click()
    btn(page, 'Save pair').click()
    time.sleep(0.5)
    shot(page, '04-collection', full=True)
    btn(page, 'Use in next game').click()
    time.sleep(0.3)

    # Built-in browse
    page.get_by_role('button', name='Back').click()
    time.sleep(0.4)
    page.get_by_role('radio', name='Built-in').click()
    time.sleep(0.8)
    shot(page, '05-builtin')
    page.get_by_role('button', name=re.compile('^🍛 Food')).click()
    time.sleep(0.3)
    page.get_by_role('button', name=re.compile('^🥤 Drinks')).click()
    time.sleep(0.5)
    shot(page, '06-subcategory-sheet')
    page.get_by_role('button', name='Save to favourites').first.click()
    page.get_by_role('button', name='Close').click()

    # Setup: 4 players, Mr White only, group vote, only my collection
    btn(page, 'Play').first.click()
    time.sleep(0.5)
    btn(page, 'Set up', exact=True).click()
    time.sleep(0.4)
    page.get_by_role('button', name=re.compile(r'^Categories')).click()
    time.sleep(0.6)
    btn(page, 'Clear').click()
    page.get_by_role('button', name=re.compile('Our professors')).click()
    shot(page, '07-categories-custom')
    page.get_by_role('button', name=re.compile(r'^Use 1 category')).click()
    time.sleep(0.3)
    page.get_by_role('button', name=re.compile(r'^Roles')).click()
    time.sleep(0.3)
    # set imposter 0, mr white 1
    page.get_by_role('button', name='Decrease').first.click()
    page.get_by_role('button', name='Increase').nth(1).click()
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)
    page.get_by_role('button', name=re.compile(r'^Rules and timers')).click()
    time.sleep(0.3)
    page.get_by_role('radio', name='Group decides').click()
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)
    shot(page, '08-setup-ready')

    # Save group
    btn(page, 'Save as a group').click()
    page.get_by_placeholder('College gang').fill('Hostel 4B')
    btn(page, 'Save group').click()
    time.sleep(0.4)

    btn(page, 'Start with').click()
    time.sleep(0.5)

    white_idx = None
    word = None
    names = []
    for i in range(4):
        h = page.locator('h2').first.inner_text()
        names.append(h)
        btn(page, 'show my word').click()
        time.sleep(0.2)
        page.get_by_role('button', name='Tap to see your word').click()
        time.sleep(0.6)
        txt = page.inner_text('body')
        if 'Mr. White' in txt and 'No word' in txt:
            white_idx = i
            if i == 0:
                shot(page, '09-mrwhite-card')
        else:
            m = re.search(r'Your word\n+(.+)', txt)
            if m:
                word = m.group(1).strip()
        page.get_by_role('button', name='Hide your word').click()
        btn(page, 'Got it').click()
        time.sleep(0.25)
    print('players', names, 'white', white_idx, 'word', word)

    # Check my word from the menu during clues
    page.get_by_role('button', name='Game menu').click()
    time.sleep(0.3)
    shot(page, '10-menu')
    btn(page, 'Check my word').click()
    page.get_by_role('button', name=re.compile(names[1])).click()
    time.sleep(0.3)
    shot(page, '11-peek-guard')
    btn(page, f'I’m {names[1]}').click()
    page.get_by_role('button', name='Tap to see your word').click()
    time.sleep(0.4)
    shot(page, '12-peek-card')
    btn(page, 'Done', exact=True).click()
    time.sleep(0.3)

    # Reload mid-game: should offer resume
    page.reload()
    page.wait_for_selector('text=Resume game')
    shot(page, '13-resume')
    btn(page, 'Resume game').click()
    time.sleep(0.4)

    btn(page, 'Skip to discussion').click()
    time.sleep(0.3)
    btn(page, 'Vote now').click()
    time.sleep(0.3)
    page.get_by_role('radio', name=re.compile(names[white_idx])).click()
    btn(page, 'Vote out').click()
    time.sleep(0.3)
    shot(page, '14-confirm-dialog')
    page.get_by_role('alertdialog').get_by_role('button', name=re.compile('Vote out')).click()
    time.sleep(1.8)
    shot(page, '15-white-out')
    btn(page, 'Continue').click()
    time.sleep(0.3)
    btn(page, 'let me guess').click()
    page.get_by_placeholder('Type your guess').fill((word or 'x').lower() + 's')
    btn(page, 'Lock in my guess').click()
    time.sleep(0.3)
    shot(page, '16-guess-judge')
    btn(page, 'Correct, they win').click()
    time.sleep(1)
    shot(page, '17-over', full=True)
    btn(page, 'End session').click()
    time.sleep(0.6)

    # Stats & history & groups
    btn(page, 'Stats').last.click()
    time.sleep(0.8)
    shot(page, '18-stats', full=True)
    btn(page, 'Game history').click()
    time.sleep(0.6)
    page.get_by_role('button', name=re.compile('won')).first.click()
    time.sleep(0.5)
    shot(page, '19-game-detail', full=True)
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)
    page.get_by_role('button', name='Back').click()
    time.sleep(0.4)
    btn(page, 'Groups').last.click()
    time.sleep(0.6)
    shot(page, '20-groups')
    page.get_by_role('button', name=re.compile('Hostel 4B')).first.click()
    time.sleep(0.6)
    shot(page, '21-group-detail', full=True)

    # Desktop layout, dark
    page.set_viewport_size({'width': 1280, 'height': 860})
    page.emulate_media(color_scheme='dark')
    page.get_by_role('button', name='Back').click()
    time.sleep(0.5)
    page.get_by_role('button', name='Play', exact=True).click()
    time.sleep(0.8)
    shot(page, '22-desktop-home')
    b.close()

print('errors:', errors)
