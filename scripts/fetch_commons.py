#!/usr/bin/env python3
"""Wikimedia Commons 에서 후보 사진을 받아 contact sheet 로 묶는다 (실제 장소 사진용).

- Commons 파일 검색 → 1000px 썸네일 다운로드
- 라이선스/저작자 정보는 credits_commons.json 에 남긴다 (CC BY/BY-SA 는 출처 표기 필요)
"""
import json
import os
import re
import sys
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw

import hashlib

from fetch_photos import contact_sheet, get, OUT, CAND, slug


def folder_slug(q):
    s = slug(q)
    return s if s else 'q' + hashlib.md5(q.encode()).hexdigest()[:8]

API = 'https://commons.wikimedia.org/w/api.php'


def search(q, n=12):
    params = {
        'action': 'query',
        'generator': 'search',
        'gsrsearch': f'filetype:bitmap {q}',
        'gsrnamespace': '6',
        'gsrlimit': str(n),
        'prop': 'imageinfo',
        'iiprop': 'url|extmetadata|size',
        'iiurlwidth': '1100',
        'format': 'json',
    }
    url = API + '?' + urllib.parse.urlencode(params)
    data = json.loads(get(url))
    pages = (data.get('query') or {}).get('pages') or {}
    return sorted(pages.values(), key=lambda p: p.get('index', 99))


def main():
    queries = json.loads(sys.argv[1])
    os.makedirs(CAND, exist_ok=True)
    path = os.path.join(OUT, 'credits_commons.json')
    credits = json.load(open(path)) if os.path.exists(path) else {}
    for q in queries:
        folder = os.path.join(CAND, 'c-' + folder_slug(q))
        os.makedirs(folder, exist_ok=True)
        try:
            pages = search(q)
        except Exception as e:
            print(f'{q}: search failed {e}')
            continue
        kept, labels = [], []
        for p in pages:
            info = (p.get('imageinfo') or [{}])[0]
            url = info.get('thumburl')
            if not url:
                continue
            idx = p.get('index', 0)
            dst = os.path.join(folder, f'{idx:02d}.jpg')
            if not os.path.exists(dst):
                try:
                    raw = get(url)
                    with open(dst, 'wb') as f:
                        f.write(raw)
                except Exception:
                    continue
            try:
                im = Image.open(dst).convert('RGB')
            except Exception:
                continue
            w, h = im.size
            if w < 700 or h == 0 or w / h < 0.85:
                continue
            im.save(dst, quality=88)
            meta = info.get('extmetadata') or {}
            credits[dst] = {
                'query': q,
                'title': p.get('title'),
                'artist': re.sub('<[^>]+>', '', (meta.get('Artist') or {}).get('value', '')),
                'license': (meta.get('LicenseShortName') or {}).get('value', ''),
                'license_url': (meta.get('LicenseUrl') or {}).get('value', ''),
                'source': info.get('descriptionurl'),
            }
            kept.append(dst)
            labels.append(f"{idx:02d} {p.get('title','')[5:][:34]}")
        json.dump(credits, open(path, 'w'), ensure_ascii=False, indent=1)
        if kept:
            print(f'{q}: {len(kept)} -> ' + contact_sheet(kept, labels, os.path.join(folder, '_sheet.jpg')))
        else:
            print(f'{q}: none')


if __name__ == '__main__':
    main()
