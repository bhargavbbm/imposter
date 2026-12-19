# End-to-end walkthroughs

Headless Chrome walkthroughs used during development (Python + Playwright).

```bash
pip install playwright && playwright install chromium   # once
npm run build && npx vite preview --port 4173 &
python3 tests/e2e/e2e_play.py  http://localhost:4173/   # full 6-player game
python3 tests/e2e/e2e_more.py  http://localhost:4173/   # custom words, Mr. White guess, resume, groups, stats
python3 tests/e2e/e2e_modes.py http://localhost:4173/   # Jester role, Undercover, Chaos, tie + revote
python3 tests/e2e/e2e_about.py http://localhost:4173/   # About, update check (GitHub API mocked), licences, Back, backup and restore
python3 tests/e2e/e2e_offline.py http://localhost:4173/ # service worker, offline start, library and licence texts offline
python3 tests/e2e/e2e_words.py http://localhost:4173/   # Mithila, adding words to a built-in category, Spread roles rule, Undercover on Mithila words
```

`e2e_about.py` never contacts GitHub: every request to the releases API is answered by a mock (newer, same, older, pre-release, no release, rate limit, malformed tag, missing APK, offline).

The scripts use Playwright's Chromium; set `CHROME=/path/to/chrome` to use another Chrome. Screenshots go to the folder in `OUT` (default: a folder in your system's temp directory).
