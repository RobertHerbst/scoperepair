"""End-to-end check of the CMS against a running build (python3 tests/admin_flow.py [base] [email] [password])."""
import sys, time, json
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000'
EMAIL = sys.argv[2] if len(sys.argv) > 2 else 'test@example.com'
PASS = sys.argv[3] if len(sys.argv) > 3 else 'local-test-pass-123'
SHOTS = sys.argv[4] if len(sys.argv) > 4 else '/home/claude/work/qa'
ok = []
def check(n, c): ok.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    ctx.add_init_script("try{localStorage.setItem('sr-cookie','all');sessionStorage.setItem('sr-pl','1')}catch(e){}")
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    api = ctx.request

    # login through the UI
    pg.goto(f'{BASE}/admin/login/', wait_until='networkidle')
    pg.screenshot(path=f'{SHOTS}/cms-login.png')
    pg.fill('input[name=email]', EMAIL); pg.fill('input[name=password]', PASS)
    pg.click('button[type=submit]')
    pg.wait_for_url(lambda u: '/login' not in u, timeout=30000); pg.wait_for_load_state('networkidle')
    check('login', '/login' not in pg.url)
    pg.screenshot(path=f'{SHOTS}/cms-dashboard.png')

    # product list
    pg.goto(f'{BASE}/admin/collections/products/', wait_until='networkidle')
    pg.screenshot(path=f'{SHOTS}/cms-products.png')
    check('products list shows 158', '158' in pg.inner_text('body'))

    # open a product in the editor
    r = api.get(f'{BASE}/api/products/?where[slug][equals]=gastroskop-pentax-eg-1580k&depth=0').json()
    pid = r['docs'][0]['id']
    pg.goto(f'{BASE}/admin/collections/products/{pid}/', wait_until='networkidle')
    pg.screenshot(path=f'{SHOTS}/cms-product-edit.png', full_page=True)
    check('editor shows model', 'EG-1580K' in pg.inner_text('body'))

    # edit via UI: set price, save
    price = pg.locator('input[name=price]')
    price.fill('4490')
    pg.keyboard.press('Control+s'); pg.wait_for_timeout(2500)
    d = api.get(f'{BASE}/api/products/{pid}/?depth=0').json()
    check('price saved via editor', d.get('price') == 4490)
    html = api.get(f'{BASE}/endoskop/gastroskop-pentax-eg-1580k/').text()
    check('site shows new price', '4' in html and '490' in html and 'Preis auf Anfrage' not in html.split('pd-price')[1][:200])

    # settings: prices off + announcement
    api.post(f'{BASE}/api/globals/settings/?locale=de', data={'showPrices': False, 'announcement': 'Zwischen den Feiertagen geschlossen'})
    html = api.get(f'{BASE}/endoskop/gastroskop-pentax-eg-1580k/').text()
    check('prices switch off → Preis auf Anfrage', 'Preis auf Anfrage' in html.split('pd-price')[1][:300])
    check('announcement bar on site', 'Zwischen den Feiertagen geschlossen' in html)
    api.post(f'{BASE}/api/globals/settings/?locale=de', data={'showPrices': True, 'announcement': ''})

    # hide product → disappears from catalogue, page 404
    api.patch(f'{BASE}/api/products/{pid}/', data={'hidden': True})
    cat = api.get(f'{BASE}/gebrauchte-endoskope/').text()
    check('hidden product not in catalogue', 'EG-1580K' not in cat)
    check('hidden product page 404', api.get(f'{BASE}/endoskop/gastroskop-pentax-eg-1580k/', max_redirects=0).status == 404)
    api.patch(f'{BASE}/api/products/{pid}/', data={'hidden': False, 'price': None})

    # change URL → old one redirects 301/308
    api.patch(f'{BASE}/api/products/{pid}/?locale=de', data={'pathDe': '/endoskop/eg-1580k-test/'})
    rr = api.get(f'{BASE}/endoskop/gastroskop-pentax-eg-1580k/', max_redirects=0)
    check(f'old URL redirects ({rr.status} → {rr.headers.get("location")})', rr.status in (301, 308) and 'eg-1580k-test' in (rr.headers.get('location') or ''))
    api.patch(f'{BASE}/api/products/{pid}/?locale=de', data={'pathDe': '/endoskop/gastroskop-pentax-eg-1580k/'})
    check('URL restored', api.get(f'{BASE}/endoskop/gastroskop-pentax-eg-1580k/').status == 200)

    # create a new product → page exists, then delete → redirect to category
    nd = api.post(f'{BASE}/api/products/?locale=de', data={'kind': 'endoscope', 'brand': 'Olympus', 'type': 'Gastroskop', 'model': 'GIF-TEST1', 'condition': 'Generalüberholt', 'title': 'Videogastroskop Olympus GIF-TEST1'}).json()
    doc = nd.get('doc', {})
    check(f'new product path {doc.get("pathDe")}', doc.get('pathDe') == '/endoskop/gastroskop-olympus-gif-test1/')
    check('new product page live', api.get(f'{BASE}{doc.get("pathDe")}').status == 200)
    api.delete(f'{BASE}/api/products/{doc.get("id")}/')
    rr = api.get(f'{BASE}{doc.get("pathDe")}', max_redirects=0)
    check(f'deleted product → category ({rr.headers.get("location")})', rr.status in (301, 308) and 'olympus' in (rr.headers.get('location') or ''))

    # inquiry from the website lands in the CMS
    before = api.get(f'{BASE}/api/inquiries/?limit=1').json()['totalDocs']
    s = api.post(f'{BASE}/api/send', data={'kind': 'callback', 'title': 'Rückruf', 'page': BASE + '/kontakt/', 'lang': 'de', 'email': '',
        'fields': [{'label': 'Name', 'value': 'Test Person', 'name': 'cb_name'}, {'label': 'Telefon', 'value': '040 123', 'name': 'cb_telefon'}], 'files': []})
    after = api.get(f'{BASE}/api/inquiries/?limit=1&sort=-createdAt').json()
    check(f'inquiry saved ({s.status})', s.ok and after['totalDocs'] == before + 1 and after['docs'][0]['name'] == 'Test Person')
    pg.goto(f'{BASE}/admin/collections/inquiries/', wait_until='networkidle')
    pg.screenshot(path=f'{SHOTS}/cms-inquiries.png')
    pg.goto(f'{BASE}/admin/collections/inquiries/{after["docs"][0]["id"]}/', wait_until='networkidle')
    pg.screenshot(path=f'{SHOTS}/cms-inquiry.png', full_page=True)
    pg.goto(f'{BASE}/admin/globals/settings/', wait_until='networkidle')
    pg.screenshot(path=f'{SHOTS}/cms-settings.png')

    # public cannot read inquiries
    anon = pw.request.new_context()
    check('inquiries are private', anon.get(f'{BASE}/api/inquiries/').status in (401, 403))
    check('no admin JS errors ' + str(errs[:2]), not errs)
    b.close()
print('\n%d/%d passed' % (sum(1 for _, x in ok if x), len(ok)))
