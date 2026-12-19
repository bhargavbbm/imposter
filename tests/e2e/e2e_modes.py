"""Third walkthrough: custom Jester role, Chaos mode twist, Undercover secrecy, secret-ballot tie + revote."""
import sys, time, re, os, tempfile
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = os.environ.get('OUT', os.path.join(tempfile.gettempdir(), 'imposter-e2e-modes'))
os.makedirs(OUT, exist_ok=True)
errors = []

def shot(page, name, full=False):
    page.screenshot(path=f'{OUT}/{name}.png', full_page=full)

def B(page, name, exact=False):
    if exact:
        return page.get_by_role('button', name=name, exact=True)
    return page.get_by_role('button', name=re.compile(re.escape(name)) if isinstance(name, str) else name)

def reveal_all(page, n, look=None):
    """Tap-reveal every card; returns list of (name, text)."""
    seen = []
    for i in range(n):
        name = page.locator('h2').first.inner_text()
        B(page, 'show my word').click()
        time.sleep(0.15)
        page.get_by_role('button', name='Tap to see your word').click()
        time.sleep(0.45)
        txt = page.get_by_role('button', name='Hide your word').inner_text()
        seen.append((name, txt))
        if look and look(txt):
            shot(page, f'card-{i}')
        page.get_by_role('button', name='Hide your word').click()
        B(page, 'Got it').click()
        time.sleep(0.15)
    return seen

def setup_players(page, n):
    page.get_by_role('button', name=re.compile(r'^Players')).click()
    B(page, 'Quick fill').click()
    page.get_by_role('button', name=str(n), exact=True).click()
    time.sleep(0.2)
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='dark')
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('text=Look around first')
    B(page, 'Look around first').click()
    time.sleep(0.3)
    B(page, 'Settings').last.click()
    page.get_by_role('radio', name='Tap to show').click()
    B(page, 'Play', exact=True).click()
    time.sleep(0.3)

    # ---------- 1. Jester custom role, group vote ----------
    B(page, 'Set up', exact=True).click()
    time.sleep(0.3)
    setup_players(page, 6)
    page.get_by_role('button', name=re.compile(r'^Roles')).click()
    B(page, 'Create a custom role').click()
    page.get_by_placeholder('Jester, Detective').fill('Jester')
    shot(page, '01-role-editor')
    B(page, 'Save role').click()
    time.sleep(0.3)
    page.get_by_role('button', name='Increase').nth(3).click()   # jester +1
    shot(page, '02-roles-with-jester')
    page.get_by_role('button', name='Back').click()
    page.get_by_role('button', name=re.compile(r'^Rules and timers')).click()
    page.get_by_role('radio', name='Group decides').click()
    page.get_by_role('button', name='Back').click()
    time.sleep(0.3)
    B(page, 'Start with').click()
    time.sleep(0.4)
    seen = reveal_all(page, 6, look=lambda t: 'Jester' in t)
    jester = next(n for n, t in seen if 'Jester' in t)
    print('jester is', jester)
    B(page, 'Skip to discussion').click()
    B(page, 'Vote now').click()
    page.get_by_role('radio', name=re.compile(jester)).click()
    B(page, 'Vote out').click()
    page.get_by_role('alertdialog').get_by_role('button', name=re.compile('Vote out')).click()
    time.sleep(1.8)
    B(page, 'Continue').click()
    time.sleep(0.8)
    body = page.inner_text('body')
    assert f'{jester} wins' in body, 'jester should win alone'
    shot(page, '03-jester-wins')
    B(page, 'Change setup').click()
    page.get_by_role('alertdialog').get_by_role('button', name='Change setup').click()
    time.sleep(0.4)

    # ---------- 2. Undercover mode: undercover never sees a role label ----------
    page.get_by_role('radio', name=re.compile('Undercover')).click()
    setup_players(page, 8)
    shot(page, '04-undercover-setup')
    B(page, 'Start with').click()
    time.sleep(0.4)
    seen = reveal_all(page, 8)
    labelled = [t for _, t in seen if 'You are' in t]
    words = [t.split('\n')[-1] for _, t in seen if 'Your word' in t]
    print('undercover game: labelled cards', labelled, 'distinct words', set(words))
    assert all('Mr. White' in t for t in labelled), 'only Mr. White is told a role in Undercover mode'
    assert len(set(words)) == 2, 'civilians and undercover see two different words'
    page.get_by_role('button', name='Game menu').click()
    B(page, 'End this game').click()
    page.get_by_role('alertdialog').get_by_role('button', name='End game').click()
    time.sleep(0.8)
    shot(page, '05-undercover-ended', full=True)
    B(page, 'Change setup').click()
    page.get_by_role('alertdialog').get_by_role('button', name='Change setup').click()
    time.sleep(0.4)

    # ---------- 3. Chaos mode: twist banner + hidden line-up ----------
    page.get_by_role('radio', name=re.compile('Chaos')).click()
    setup_players(page, 7)
    B(page, 'Start with').click()
    time.sleep(0.4)
    reveal_all(page, 7)
    body = page.inner_text('body')
    assert 'Chaos twist' in body
    shot(page, '06-chaos-twist')
    page.get_by_role('button', name='Game menu').click()
    time.sleep(0.3)
    assert 'line-up is secret' in page.inner_text('body')
    shot(page, '07-chaos-menu')
    B(page, 'End this game').click()
    page.get_by_role('alertdialog').get_by_role('button', name='End game').click()
    time.sleep(0.6)
    B(page, 'Change setup').click()
    page.get_by_role('alertdialog').get_by_role('button', name='Change setup').click()
    time.sleep(0.4)

    # ---------- 4. Secret ballot tie → revote ----------
    page.get_by_role('radio', name=re.compile('Classic')).click()
    setup_players(page, 4)
    B(page, 'Start with').click()
    time.sleep(0.3)
    seen = reveal_all(page, 4)
    names = [n for n, _ in seen]
    B(page, 'Skip to discussion').click()
    B(page, 'Vote now').click()
    # votes: A,B -> C ; C,D -> B  => tie between B and C
    plan = {names[0]: names[2], names[1]: names[2], names[2]: names[1], names[3]: names[1]}
    for _ in range(4):
        voter = page.locator('h2').first.inner_text()
        B(page, 'let me vote').click()
        page.get_by_role('radio', name=re.compile(plan[voter])).click()
        B(page, 'Lock in').click()
        time.sleep(0.15)
    B(page, 'Reveal the result').click()
    time.sleep(0.5)
    body = page.inner_text('body')
    assert 'It’s a tie' in body, 'tie banner expected'
    shot(page, '08-revote')
    b.close()

print('errors:', errors)
