"""Interaction smoke tests for the Next.js site (desktop + mobile).

    npm run build && npm start          # site on :3000
    python3 tests/flows.py [base_url]

/api/send is mocked, so no e-mail goes out.
"""
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000'
ok = []


def check(name, cond):
    ok.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name)


def mock_send(pg, status=200):
    pg.unroute('**/api/send')
    body = '{"ok":true}' if status == 200 else '{"ok":false}'
    pg.route('**/api/send', lambda r: r.fulfill(status=status, content_type='application/json', body=body))


def fill_contact(pg):
    pg.click('[data-step]:not([hidden]) input[name=anrede] >> nth=1', force=True)
    for k, v in (('firma', 'Praxis Muster'), ('vorname', 'Anna'), ('nachname', 'Muster'), ('email', 'praxis@beispiel.de'), ('telefon', '040 000000')):
        pg.fill(f'[data-step]:not([hidden]) [name={k}]', v)


with sync_playwright() as pw:
    b = pw.chromium.launch()
    errors = []
    for w, h in ((1440, 900), (390, 844)):
        ctx = b.new_context(viewport={'width': w, 'height': h})
        ctx.add_init_script("try{localStorage.setItem('sr-cookie','all');sessionStorage.setItem('sr-pl','1')}catch(e){}")
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'status of 500' not in m.text else None)  # 500 = mocked send error
        tag = f'@{w}'
        mock_send(pg)

        # repair wizard full flow
        pg.goto(f'{BASE}/abholauftrag/', wait_until='networkidle')
        pg.click('[data-next]')
        check('wizard blocks empty step' + tag, pg.is_visible('[data-field=hersteller].is-invalid'))
        pg.click('input[name=hersteller][value=Olympus]', force=True)
        pg.click('input[name=typ][value=Koloskop]', force=True)
        pg.click('[data-model-chips] .chip-btn >> nth=0')
        pg.click('[data-next]')
        pg.click('[data-next]')
        check('defect required' + tag, pg.is_visible('[data-field=defekt].is-invalid'))
        pg.click('input[name=defekt] >> nth=0', force=True)
        pg.click('[data-next]')
        pg.click('input[name=leihgeraet][value=ja]', force=True)
        check('loaner panel' + tag, pg.is_visible('[data-show-if="leihgeraet=ja"]'))
        pg.click('[data-next]')
        pg.fill('[name=strasse]', 'Rathausplatz 4'); pg.fill('[name=plz]', '22767'); pg.fill('[name=ort]', 'Hamburg')
        pg.click('[data-next]')
        fill_contact(pg)
        pg.click('[data-next]')
        txt = pg.inner_text('[data-review-box]')
        check('review shows device' + tag, 'Olympus' in txt)
        pg.click('[data-submit]')
        check('consent required' + tag, pg.is_visible('[data-field=consent].is-invalid'))
        pg.click('input[name=consent]', force=True)
        pg.click('[data-submit]')
        pg.wait_for_timeout(1500)
        check('wizard success' + tag, pg.is_visible('#done'))

        # contact: error state, then success
        pg.goto(f'{BASE}/kontakt/', wait_until='networkidle')
        mock_send(pg, 500)
        pg.click('input[name=anrede] >> nth=1', force=True)
        pg.select_option('#f-betreff', index=1)
        pg.fill('#f-firma', 'Praxis')
        pg.fill('#f-vorname', 'A'); pg.fill('#f-nachname', 'B')
        pg.fill('#f-email', 'ok@test.de'); pg.fill('#f-nachricht', 'Test')
        pg.click('#msg-form input[name=consent]', force=True)
        pg.click('#msg-form [type=submit]')
        pg.wait_for_timeout(1500)
        check('send error shown' + tag, pg.is_visible('#msg-form [data-send-error]'))
        mock_send(pg)
        pg.click('#msg-form [type=submit]')
        pg.wait_for_timeout(1500)
        check('contact success' + tag, pg.is_visible('#msg-ok'))
        pg.goto(f'{BASE}/kontakt/?tab=rueckruf', wait_until='networkidle')
        check('callback tab from url' + tag, pg.is_visible('#panel-cb'))

        # catalogue filter + live category page
        pg.goto(f'{BASE}/gebrauchte-endoskope/?hersteller=pentax&typ=koloskop', wait_until='networkidle')
        n = pg.locator('[data-p]:not(.is-hidden)').count()
        cnt = pg.inner_text('[data-count]')
        check(f'catalog prefilter ({cnt})' + tag, '23' in cnt and n == 12)
        pg.click('[data-more]')
        check('load more' + tag, pg.locator('[data-p]:not(.is-hidden)').count() == 23)
        pg.fill('[data-search]', 'ec-3890')
        pg.wait_for_timeout(400)
        check('search' + tag, 0 < pg.locator('[data-p]:not(.is-hidden)').count() < 12)
        pg.goto(f'{BASE}/gebrauchte-endoskope/gebrauchte-olympus-endoskope/', wait_until='networkidle')
        check('category page presets brand' + tag, pg.get_attribute('[data-filter=brand][data-value=olympus]', 'aria-pressed') == 'true')

        # product gallery + inquiry
        pg.goto(f'{BASE}/endoskop/gastroskop-pentax-eg-1580k/', wait_until='networkidle')
        check('gallery prev disabled at start' + tag, pg.is_disabled('[data-gal-prev]'))
        pg.click('[data-gal-next]')
        check('gallery next' + tag, pg.is_enabled('[data-gal-prev]'))
        pg.click('[data-inq-open]')
        check('inquiry opens' + tag, pg.is_visible('#inq'))

        # calculator
        pg.goto(f'{BASE}/kostenrechner/', wait_until='networkidle')
        for k, v in (('devices', '4'), ('contract', '12000'), ('repairs', '3'), ('cost', '1500')):
            pg.fill(f'[name={k}]', v)
        check('calculator result' + tag, pg.is_visible('[data-calc-res]') and '7' in pg.inner_text('[data-out-diff]'))

        if w < 500:
            pg.goto(f'{BASE}/', wait_until='networkidle')
            pg.click('[data-burger]')
            pg.wait_for_timeout(400)
            check('mobile menu opens' + tag, pg.is_visible('[data-mnav]') and pg.evaluate("document.body.classList.contains('is-locked')"))
            pg.click('[data-mnav-toggle] >> nth=0')
            pg.wait_for_timeout(400)
            check('mobile submenu' + tag, pg.is_visible('.mnav-sub.is-open a >> nth=0'))
            pg.click('[data-burger]')
            pg.wait_for_timeout(400)
            check('mobile menu closes' + tag, not pg.is_visible('[data-mnav]'))
        else:
            pg.goto(f'{BASE}/', wait_until='networkidle')
            pg.hover('.nav-item[data-dd] >> nth=0')
            pg.wait_for_timeout(300)
            check('dropdown hover' + tag, pg.is_visible('.nav-item .dd.is-open a >> nth=0'))
            pg.click('.lang-btn')
            check('lang dropdown' + tag, pg.is_visible('.lang .dd.is-open'))
            href = pg.get_attribute('.lang .dd a[hreflang=en]', 'href')
            check(f'lang switch target ({href})' + tag, href == '/en/')
            # nothing covers the clickable elements (fresh page, cookie banner dismissed)
            pg.goto(f'{BASE}/', wait_until='networkidle')
            blocked = pg.evaluate("""() => [...document.querySelectorAll('a,button')].filter(e => {
              if (e.closest('.dd, [hidden]') || getComputedStyle(e).visibility === 'hidden') return false;
              const r = e.getBoundingClientRect(); if (!r.width || r.top < 0 || r.bottom > innerHeight) return false;
              const x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
              return x && !e.contains(x) && !x.contains(e); }).map(e => e.textContent.trim().slice(0, 30))""")
            check(f'no covered clicks {blocked[:3]}' + tag, not blocked)
        ctx.close()
    check('no JS errors ' + str(errors[:3]), not errors)
    b.close()
print('\n%d/%d passed' % (sum(1 for _, x in ok if x), len(ok)))
