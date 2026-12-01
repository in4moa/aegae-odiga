"""v6 스크린샷 — 390×844 (iPhone 14 기준) 로 주요 화면을 찍는다.

실행: (dist 를 4173 에 띄운 뒤) python3 scripts/shots6.py [outdir]
"""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

URL = 'http://127.0.0.1:4173/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/workspace/aegae-odiga/docs/screenshots'
ERRORS = []


async def scroll_home(page, top):
    await page.locator('.home-scroll').evaluate(
        "(el, t) => el.scrollTo({ top: t, behavior: 'instant' })", top
    )
    await page.wait_for_timeout(420)


async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(
            viewport={'width': 390, 'height': 844},
            device_scale_factor=2,
            is_mobile=True,
            has_touch=True,
            locale='ko-KR',
            timezone_id='Asia/Seoul',
        )
        page = await ctx.new_page()
        page.on('console', lambda m: ERRORS.append(f'[{m.type}] {m.text}') if m.type in ('error', 'warning') else None)
        page.on('pageerror', lambda e: ERRORS.append(f'[pageerror] {e}'))

        await page.goto(URL, wait_until='networkidle')
        await page.wait_for_timeout(900)

        await page.screenshot(path=f'{OUT}/home.png')
        print('home ok')

        await scroll_home(page, 470)
        await page.screenshot(path=f'{OUT}/home-sections.png')
        print('home-sections ok')

        await page.locator('.home-scroll').evaluate("el => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' })")
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/home-popular.png')
        print('home-popular ok')

        # 저장한 곳이 쌓인 홈
        await page.locator('.spot .like').nth(0).click()
        await page.wait_for_timeout(200)
        await page.locator('.spot .like').nth(1).click()
        await page.wait_for_timeout(300)
        await page.locator('.rail').first.evaluate('el => { el.style.scrollSnapType = "none"; el.scrollLeft = 0 }')
        await page.wait_for_timeout(150)
        await page.get_by_role('heading', name='저장한 곳').scroll_into_view_if_needed()
        await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/home-liked.png')
        print('home-liked ok')

        # 목록
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/list.png')
        print('list ok / 카드', await page.locator('.card').count())

        # 목록 — 강아지 모드
        await page.get_by_role('tab', name='강아지어디가').click()
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/list-dog.png')
        print('list-dog ok / 카드', await page.locator('.card').count())

        # 지도
        await page.get_by_role('tab', name='전체').click()
        await page.locator('.tab', has_text='지도').click()
        await page.wait_for_timeout(4200)
        await page.screenshot(path=f'{OUT}/map.png')
        print('map ok / 핀', await page.locator('.aegae-pin').count())

        # 상세
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(500)
        await page.locator('.card__open').first.click()
        await page.wait_for_timeout(1200)
        await page.screenshot(path=f'{OUT}/detail.png')
        print('detail ok')
        await page.eval_on_selector('.sheet__scroll', 'el => { el.scrollTop = 330 }')
        await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/detail-info.png')
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(400)

        # 제보
        await page.locator('.tab', has_text='제보').click()
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/report.png')
        print('report ok')

        layout = await page.evaluate(
            """() => {
          const tabs = [...document.querySelectorAll('.tab')].map(t => {
            const r = t.getBoundingClientRect();
            return { label: t.innerText.trim(), left: Math.round(r.left), right: Math.round(r.right),
                     clipped: t.scrollWidth > t.clientWidth + 1 };
          });
          const bad = [];
          document.querySelectorAll('body *').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return;
            if (r.right > window.innerWidth + 1 || r.left < -1) {
              const cs = getComputedStyle(el);
              if (cs.position === 'fixed' || el.closest('.leaflet-pane') || el.closest('.rail') || el.closest('.chips')) return;
              bad.push(el.className + ' | left=' + Math.round(r.left) + ' right=' + Math.round(r.right));
            }
          });
          return { tabs, docW: document.documentElement.scrollWidth, winW: window.innerWidth, bad: bad.slice(0, 10) };
        }"""
        )
        print('layout:', json.dumps(layout, ensure_ascii=False))

        broken = await page.evaluate(
            """() => Array.from(document.images)
            .filter(i => !i.complete || i.naturalWidth === 0)
            .map(i => i.currentSrc || i.src)"""
        )
        print('broken images:', broken)
        print('console issues:', ERRORS[:8] if ERRORS else 'none')
        await browser.close()


asyncio.run(main())
