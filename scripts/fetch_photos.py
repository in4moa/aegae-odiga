#!/usr/bin/env python3
"""Openverse(무료 라이선스 이미지 검색)에서 후보 사진을 받아 contact sheet 로 묶는다.

- license_type=commercial (상업적 이용 가능: CC0/PDM/CC BY/CC BY-SA)
- 받은 사진은 _work/v6photos/cand/<query-slug>/ 아래에 저장하고, 출처는 credits.json 에 남긴다.
이 스크립트는 후보 고르기용이며, 최종 선택본은 pick_photos.py 로 assets/web/photos/ 에 넣는다.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(os.path.dirname(ROOT), '_work', 'v6photos')
CAND = os.path.join(OUT, 'cand')
UA = {'User-Agent': 'aegae-odiga-demo/6.0 (asset sourcing for local demo)'}


def get(url, timeout=40, tries=4):
    last = None
    for attempt in range(tries):
        req = urllib.request.Request(url, headers=UA)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            last = e
            if e.code in (403, 429, 502, 503):
                time.sleep(6 * (attempt + 1))
                continue
            raise
    raise last


def search(q, n=20, source=None):
    params = {
        'q': q,
        'license_type': 'commercial',
        'page_size': str(n),
        'mature': 'false',
    }
    if source:
        params['source'] = source
    url = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode(params)
    data = json.loads(get(url))
    return data.get('results', [])


def slug(q):
    return re.sub(r'[^a-z0-9]+', '-', q.lower()).strip('-')


def contact_sheet(paths, labels, out_path, cols=4, cell=(300, 210)):
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cell[0], rows * (cell[1] + 18)), 'white')
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(paths):
        try:
            im = Image.open(p).convert('RGB')
        except Exception:
            continue
        im.thumbnail(cell)
        x = (i % cols) * cell[0]
        y = (i // cols) * (cell[1] + 18)
        sheet.paste(im, (x + (cell[0] - im.width) // 2, y))
        d.text((x + 4, y + cell[1] + 3), labels[i], fill='black')
    sheet.save(out_path, quality=88)
    return out_path


def main():
    queries = json.loads(sys.argv[1]) if len(sys.argv) > 1 else []
    source = sys.argv[2] if len(sys.argv) > 2 else None
    if not queries:
        print('usage: fetch_photos.py \'["query1","query2"]\' [source]')
        return
    os.makedirs(CAND, exist_ok=True)
    credits_path = os.path.join(OUT, 'credits.json')
    credits = json.load(open(credits_path)) if os.path.exists(credits_path) else {}
    for q in queries:
        time.sleep(5)
        s = slug(q)
        folder = os.path.join(CAND, s)
        os.makedirs(folder, exist_ok=True)
        try:
            results = search(q, source=source)
        except Exception as e:
            print(f'{q}: search failed {e}')
            continue
        kept, labels = [], []
        for i, r in enumerate(results):
            url = r.get('url')
            if not url:
                continue
            dst = os.path.join(folder, f'{i:02d}.jpg')
            if not os.path.exists(dst):
                try:
                    time.sleep(1.2)
                    raw = get(url)
                    with open(dst, 'wb') as f:
                        f.write(raw)
                except Exception:
                    continue
            try:
                im = Image.open(dst)
                w, h = im.size
            except Exception:
                continue
            if w < 800 or w / max(h, 1) < 0.85:
                os.remove(dst)
                continue
            credits[dst] = {
                'query': q,
                'title': r.get('title'),
                'creator': r.get('creator'),
                'license': f"{r.get('license')} {r.get('license_version') or ''}".strip(),
                'license_url': r.get('license_url'),
                'source': r.get('foreign_landing_url'),
                'provider': r.get('provider'),
            }
            kept.append(dst)
            labels.append(f'{i:02d} {w}x{h}')
        json.dump(credits, open(credits_path, 'w'), ensure_ascii=False, indent=1)
        if kept:
            sheet = contact_sheet(kept, labels, os.path.join(folder, '_sheet.jpg'))
            print(f'{q}: {len(kept)} -> {sheet}')
        else:
            print(f'{q}: none')


if __name__ == '__main__':
    main()
