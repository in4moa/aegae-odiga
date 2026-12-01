#!/usr/bin/env python3
"""후보 사진 중 고른 것만 4:3 으로 잘라 assets/web/photos/<place-id>.jpg 로 넣고,
출처 표기(docs/PHOTO-CREDITS.md)를 만든다.

- 모든 사진은 Openverse(Stocksnap CC0 / Flickr CC BY) · Wikimedia Commons(CC BY·BY-SA) 에서 받은 무료 라이선스.
- 같은 사진이 두 카드에 겹치지 않도록 place-id 하나에 파일 하나를 1:1로 매핑한다.
"""
import json
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAND = os.path.join(os.path.dirname(ROOT), '_work', 'v6photos', 'cand')
DST = os.path.join(ROOT, 'src', 'assets', 'web', 'photos')
CREDITS_MD = os.path.join(ROOT, 'docs', 'PHOTO-CREDITS.md')

# place-id -> 후보 파일 (cand 폴더 기준 상대 경로)
MAP = {
    # 카페 17
    'bs-bukgu-dipfi': 'coffee-shop-interior/01.jpg',
    'bs-gangseo-forest3002': 'coffee-cup-table-morning/06.jpg',
    'bs-haeundae-fruiterie': 'cafe-interior/00.jpg',
    'bs-haeundae-prahran': 'brunch-table-food/00.jpg',
    'bs-gijang-deilli': 'brunch-table-food/02.jpg',
    'bs-gijang-oursoop': 'coffee-shop-window-seat/00.jpg',
    'bs-gijang-farmcafe': 'latte-art-cup/17.jpg',
    'bs-gijang-demere': 'latte-art-cup/10.jpg',
    'bs-saha-bird': 'coffee-cup-table-morning/02.jpg',
    'bs-busanjin-marzimok': 'coffee-shop-interior/00.jpg',
    'bs-suyeong-workingholiday': 'coffee-cup-table-morning/04.jpg',
    'seoul-gangdong-comme131': 'latte-art-cup/13.jpg',
    'seoul-gwanak-puppycoffee': 'golden-retriever-dog/00.jpg',
    'gg-seongnam-meetus': 'bakery-bread/04.jpg',
    'gg-namyangju-rivernine': 'coffee-cup-table-morning/00.jpg',
    'gg-yangpyeong-mur': 'cafe-interior/01.jpg',
    'gg-namyangju-sosowongi': 'golden-retriever-dog/01.jpg',
    # 식당 3
    'bs-haeundae-oira': 'brunch-table-food/01.jpg',
    'seoul-gwangjin-dekad': 'dessert-cake-cafe/00.jpg',
    'gg-gimpo-55gallon': 'bakery-bread/02.jpg',
    # 체험관 6
    'bs-gijang-saessaknuri': 'museum-interior/03.jpg',
    'bs-namgu-dongki': 'c-q8a5d43b9/03.jpg',
    'seoul-gwangjin-sangsnara': 'museum-interior/01.jpg',
    'seoul-jongno-csc': 'c-q6376a112/07.jpg',
    'gg-yongin-gcm': 'c-q6376a112/10.jpg',
    'gg-gwacheon-childcenter': 'c-q62c78822/03.jpg',
    # 공원 5
    'bs-sasang-samnak': 'park-bench-trees/19.jpg',
    'bs-gangseo-maekdo': 'park-bench-trees/04.jpg',
    'bs-haeundae-naru': 'park-bench-trees/17.jpg',
    'seoul-seongdong-seoulforest': 'city-park-walkway-autumn/00.jpg',
    'seoul-songpa-olympicpark': 'c-qa5555e84/01.jpg',
    # 숙소 3
    'bs-gijang-yoonstay': 'cabin-forest/04.jpg',
    'bs-gijang-banditbul': 'cabin-forest/00.jpg',
    'bs-gijang-dreamhouse': 'cabin-forest/02.jpg',
    # 지역행사 5
    'ev-busan-christmas-village': 'christmas-market-lights/00.jpg',
    'ev-busan-kpetfair-winter': 'c-q7254b73a/01.jpg',
    'ev-seoul-gwanghwamun-market': 'c-q760ddd30/02.jpg',
    'ev-seoul-christmas-petshow': 'festival-crowd/02.jpg',
    'ev-gyeonggi-petmore-suwon': 'c-q7254b73a/02.jpg',
}


def crop_43(im, w=840):
    im = im.convert('RGB')
    target = w / 630
    W, H = im.size
    if W / H > target:
        nw = int(H * target)
        im = im.crop(((W - nw) // 2, 0, (W + nw) // 2, H))
    else:
        nh = int(W / target)
        top = int((H - nh) * 0.42)  # 살짝 위쪽 기준 — 인물/수평선이 덜 잘린다
        im = im.crop((0, top, W, top + nh))
    return im.resize((w, int(w / target)), Image.LANCZOS)


def main():
    os.makedirs(DST, exist_ok=True)
    ov = json.load(open(os.path.join(os.path.dirname(CAND), 'credits.json')))
    cm = json.load(open(os.path.join(os.path.dirname(CAND), 'credits_commons.json')))
    places = {p['id']: p for p in json.load(open(os.path.join(ROOT, 'src/data/places.json')))['places']}

    rows, used, total = [], set(), 0
    for pid, rel in MAP.items():
        src = os.path.join(CAND, rel)
        if not os.path.exists(src):
            raise SystemExit(f'후보 없음: {src}')
        dst = os.path.join(DST, pid + '.jpg')
        crop_43(Image.open(src)).save(dst, 'JPEG', quality=82, optimize=True, progressive=True)
        total += os.path.getsize(dst)
        used.add(rel)
        c = ov.get(src) or cm.get(src) or {}
        artist = c.get('artist') or c.get('creator') or '-'
        rows.append(
            f"| {places[pid]['name']} | `{pid}.jpg` | {c.get('title') or '-'} | {artist} | "
            f"{c.get('license') or '-'} | {c.get('source') or '-'} |"
        )
    credits_json = {
        pid: {
            'artist': (ov.get(os.path.join(CAND, rel)) or cm.get(os.path.join(CAND, rel)) or {}).get('artist')
            or (ov.get(os.path.join(CAND, rel)) or cm.get(os.path.join(CAND, rel)) or {}).get('creator') or '',
            'license': (ov.get(os.path.join(CAND, rel)) or cm.get(os.path.join(CAND, rel)) or {}).get('license') or '',
        }
        for pid, rel in MAP.items()
    }
    with open(os.path.join(ROOT, 'src', 'data', 'photo-credits.json'), 'w') as f:
        json.dump(credits_json, f, ensure_ascii=False, indent=1)

    with open(CREDITS_MD, 'w') as f:
        f.write('# 사진 출처\n\n')
        f.write('앱에 넣은 장소 사진은 모두 상업적 이용이 가능한 무료 라이선스 사진을 1회 내려받아 `src/assets/web/photos/` 에 함께 넣었습니다.\n')
        f.write('CC BY / CC BY-SA 사진은 아래와 같이 저작자와 라이선스를 표기합니다. (Stocksnap 사진은 CC0)\n\n')
        f.write('| 장소 | 파일 | 원제 | 저작자 | 라이선스 | 원본 |\n|---|---|---|---|---|---|\n')
        f.write('\n'.join(rows) + '\n')
    print(f'{len(MAP)}장 · {total/1024/1024:.2f}MB · 중복 {len(MAP)-len(used)}건')


if __name__ == '__main__':
    main()
