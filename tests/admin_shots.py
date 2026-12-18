"""Screenshots of the CMS (light + dark) for visual review: python3 tests/admin_shots.py [base] [outdir] [lang]"""
import sys
from playwright.sync_api import sync_playwright
B = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/work/qa'
with sync_playwright() as p:
    b = p.chromium.launch()
    for theme in ('light', 'dark'):
        c = b.new_context(viewport={'width': 1440, 'height': 900}, color_scheme=theme)
        pg = c.new_page()
        pg.goto(B + '/admin/login/', wait_until='networkidle')
        if theme == 'light': pg.screenshot(path=f'{OUT}/th-login.png')
        pg.fill('input[name=email]', 'test@example.com'); pg.fill('input[name=password]', 'local-test-pass-123'); pg.click('button[type=submit]')
        pg.wait_for_url(lambda u: '/login' not in u, timeout=30000); pg.wait_for_load_state('networkidle')
        pg.screenshot(path=f'{OUT}/th-{theme}-dashboard.png')
        pg.goto(B + '/admin/collections/products/', wait_until='networkidle'); pg.screenshot(path=f'{OUT}/th-{theme}-list.png')
        if not pg.locator('.template-default--nav-open').count(): pg.locator('.nav-toggler').first.click(); pg.wait_for_timeout(500)
        pg.screenshot(path=f'{OUT}/th-{theme}-list-nav-open.png')
        pg.locator('.nav-toggler').first.click(); pg.wait_for_timeout(300)
        r = c.request.get(B + '/api/products/?where[slug][equals]=gastroskop-pentax-eg-1580k&depth=0').json()
        pg.goto(B + f"/admin/collections/products/{r['docs'][0]['id']}/", wait_until='networkidle')
        pg.locator('input[name=price]').click()
        pg.screenshot(path=f'{OUT}/th-{theme}-edit.png')
        pg.goto(B + '/admin/globals/settings/', wait_until='networkidle'); pg.screenshot(path=f'{OUT}/th-{theme}-settings.png')
        c.close()
    b.close()
