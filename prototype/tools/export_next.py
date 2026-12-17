"""Export the prototype content (content.py + data/) to JSON for the Next.js site.

    python3 prototype/tools/export_next.py

Writes content/site.json (texts, navigation, FAQ, legal) and content/products.json
(catalogue, later the seed for the database). Only DE and EN are exported.
Product images are resized into public/img (cached, like build.py did for site/img).
"""
import json
import os
import re
import sys
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
PROTO = os.path.dirname(HERE)
REPO = os.path.dirname(PROTO)
sys.path.insert(0, PROTO)

import content as C  # noqa: E402
import build as B  # noqa: E402

LANGS = ('de', 'en')
B.SITE = os.path.join(REPO, 'public')  # images go to public/img


def strip(x):
    """Drop fr/ru from every L() dict, recursively; tuples become lists."""
    if isinstance(x, dict):
        if set(x.keys()) >= {'de', 'en'} and set(x.keys()) <= {'de', 'en', 'fr', 'ru'}:
            return {k: strip(x[k]) for k in LANGS}
        return {str(k): strip(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [strip(v) for v in x]
    return x


def path_of(url):
    return urlparse(url).path


def img_out(r):
    if not r:
        return None
    return {str(k): v for k, v in r.items()}


def main():
    images = B.build_images()
    for fn in os.listdir(os.path.join(B.SITE, 'img')):
        if fn.endswith('.src'):
            os.remove(os.path.join(B.SITE, 'img', fn))
    raw = {p['slug']: p for p in json.load(open(os.path.join(PROTO, 'data', 'products_live.json'), encoding='utf-8'))}

    products = []
    for p in C.PRODUCTS:
        v = {l: B.product_view(p, l, images) for l in LANGS}
        r = raw[p['slug']]
        specs = []
        for s_de, s_en in zip(v['de']['specs_l'], v['en']['specs_l']):
            specs.append({'key': s_de['key'], 'label': {'de': s_de['label'], 'en': s_en['label']},
                          'hint': {'de': s_de['hint'], 'en': s_en['hint']}, 'vals': {'de': s_de['vals'], 'en': s_en['vals']}})
        products.append({
            'slug': p['slug'], 'kind': p['kind'], 'liveKind': r['kind'],
            'brand': p['brand'], 'brandSlug': p['brand_slug'], 'type': p['type'], 'typeSlug': p['type_slug'],
            'cond': p['cond'], 'condSlug': p['cond_slug'], 'model': p['model'],
            'title': {l: v[l]['title_l'] for l in LANGS},
            'dia': p['dia'], 'channel': p['channel'], 'specs': specs,
            'imgs': [img_out(i) for i in v['de']['imgs']],
            'acc': {l: [{'name': a['name'], 'desc': a['desc'], 'img': img_out(a['img'])} for a in v[l]['acc_l']] for l in LANGS},
            'desc': {l: p['desc'][l] for l in LANGS},
            'path': {'de': path_of(r['url_de']), 'en': path_of(r['url_en'])},
            'price': None,  # prototype prices were placeholders; real prices come from the CMS
            'hidden': False, 'sortkey': p['sortkey'],
        })

    faq_keys = ['home', 'repair', 'loaner', 'used', 'buy', 'systems']
    site = strip({
        'company': C.COMPANY, 'hours': C.HOURS, 'nav': C.NAV, 'footerCols': C.FOOTER_COLS, 'legalLinks': C.LEGAL_LINKS,
        'T': C.T, 'types': C.TYPES, 'typesPlural': C.TYPES_PLURAL, 'conditions': C.CONDITIONS, 'specLabels': C.SPEC_LABELS,
        'defects': C.DEFECTS, 'formDeviceTypes': C.FORM_DEVICE_TYPES, 'formDeviceTypesTr': C.FORM_DEVICE_TYPES_TR,
        'contactSubjects': C.CONTACT_SUBJECTS, 'repairSteps': C.REPAIR_STEPS, 'trust': C.TRUST, 'figures': C.FIGURES,
        'P': C.P, 'legalTitles': C.LEGAL_TITLES,
    })
    site['faq'] = {k: {l: C.faq(k, l) for l in LANGS} for k in faq_keys}
    site['legal'] = {k: {l: C.LEGAL[k][l] for l in LANGS} for k in C.LEGAL}
    site['models'] = B.model_index()
    site['images'] = {k: img_out(v) for k, v in images.items() if isinstance(k, str) and not k.startswith(('http', 'pages/', 'products/', 'accessories/'))}

    out = os.path.join(REPO, 'content')
    os.makedirs(out, exist_ok=True)
    json.dump(site, open(os.path.join(out, 'site.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(products, open(os.path.join(out, 'products.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('exported', len(products), 'products;', 'images:', list(site['images'].keys()))


if __name__ == '__main__':
    main()
