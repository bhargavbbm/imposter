"""End-to-end walkthrough of a full pass-and-play game in headless Chrome."""
import sys, time, re, os, tempfile
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = os.environ.get('OUT', os.path.join(tempfile.gettempdir(), 'imposter-e2e-play'))
import os
os.makedirs(OUT, exist_ok=True)

errors = []

def shot(page, name):
    page.screenshot(path=f'{OUT}/{name}.png')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='dark', has_touch=False)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('text=Imposter')
    time.sleep(0.6)
    shot(page, '01-welcome')
    page.get_by_role('button', name='Set up a game').click()
    time.sleep(0.5)
    shot(page, '02-setup')

    # players: add one more named player
    page.get_by_role('button', name=re.compile(r'^Players')).click()
    time.sleep(0.3)
    page.get_by_placeholder('Add a name').fill('Aarav, Priya')
    page.get_by_role('button', name='Add player').click()
    time.sleep(0.3)
    shot(page, '03-players')
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)

    # roles: 1 imposter + 1 mr white
    page.get_by_role('button', name=re.compile(r'^Roles')).click()
    time.sleep(0.3)
    page.get_by_role('button', name='Imposter + Mr. White').click()
    time.sleep(0.2)
    shot(page, '04-roles')
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)

    page.get_by_role('button', name=re.compile(r'^Categories')).click()
    time.sleep(0.8)
    shot(page, '05-categories')
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)
    page.get_by_role('button', name=re.compile(r'^Difficulty')).click()
    time.sleep(0.3)
    shot(page, '06-difficulty')
    page.get_by_role('radio', name='Hard').click()
    time.sleep(0.6)

    page.get_by_role('button', name='Start with').click()
    time.sleep(0.6)
    shot(page, '07-handoff')

    n = 6
    for i in range(n):
        page.get_by_role('button', name='show my word').click()
        time.sleep(0.3)
        card = page.get_by_role('button', name='Press and hold')
        box = card.bounding_box()
        page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        page.mouse.down()
        time.sleep(0.6)
        if i < 2:
            shot(page, f'08-reveal-held-{i}')
        page.mouse.up()
        time.sleep(0.2)
        if i == 0:
            shot(page, '09-reveal-released')
        page.get_by_role('button', name='Got it').click()
        time.sleep(0.3)

    shot(page, '10-clues')
    for i in range(n):
        btn = page.get_by_role('button', name='Next player')
        if btn.count() == 0:
            btn = page.get_by_role('button', name='Done, start the discussion')
        btn.click()
        time.sleep(0.15)
    time.sleep(0.4)
    shot(page, '11-discussion')
    page.get_by_role('button', name='Vote now').click()
    time.sleep(0.4)
    shot(page, '12-vote-handoff')

    # Everyone votes for the first candidate shown that isn't themselves
    for i in range(n):
        page.get_by_role('button', name='let me vote').click()
        time.sleep(0.25)
        if i == 0:
            shot(page, '13-ballot')
        radios = page.get_by_role('radio')
        radios.nth(0).click()
        page.get_by_role('button', name='Lock in').click()
        time.sleep(0.2)
    shot(page, '14-votes-in')
    page.get_by_role('button', name='Reveal the result').click()
    time.sleep(1.8)
    shot(page, '15-elimination')

    # Continue until game over (play more rounds by voting again if needed)
    for rnd in range(8):
        body = page.inner_text('body')
        if 'Last chance' in body or 'let me guess' in body:
            page.get_by_role('button', name='let me guess').click()
            page.get_by_placeholder('Type your guess').fill('banana')
            page.get_by_role('button', name='Lock in my guess').click()
            time.sleep(0.3)
            shot(page, '16-guess-judge')
            page.get_by_role('button', name='Wrong guess').click()
            time.sleep(0.6)
        elif page.get_by_role('button', name='Continue').count():
            page.get_by_role('button', name='Continue').click()
            time.sleep(0.6)
        body = page.inner_text('body')
        if 'Session scores' in body or 'Final leaderboard' in body:
            break
        if page.get_by_role('button', name='Skip to discussion').count():
            page.get_by_role('button', name='Skip to discussion').click()
            time.sleep(0.2)
        if page.get_by_role('button', name='Vote now').count() or page.get_by_role('button', name='Time to vote').count():
            (page.get_by_role('button', name='Vote now') if page.get_by_role('button', name='Vote now').count() else page.get_by_role('button', name='Time to vote')).click()
            time.sleep(0.3)
            while page.get_by_role('button', name='let me vote').count():
                page.get_by_role('button', name='let me vote').click()
                time.sleep(0.15)
                page.get_by_role('radio').nth(0).click()
                page.get_by_role('button', name='Lock in').click()
                time.sleep(0.15)
            page.get_by_role('button', name='Reveal the result').click()
            time.sleep(1.8)
            while page.get_by_role('button', name='let me vote').count() == 0 and 'tie' in page.inner_text('body').lower() and page.get_by_role('button', name='Reveal the result').count() == 0 and page.get_by_role('button', name='Continue').count() == 0:
                break
    time.sleep(0.8)
    shot(page, '17-game-over')
    page.screenshot(path=f'{OUT}/17b-game-over-full.png', full_page=True)

    page.get_by_role('button', name='Next game, new word').click()
    time.sleep(0.6)
    shot(page, '18-next-game')
    b.close()

print('errors:', errors)
