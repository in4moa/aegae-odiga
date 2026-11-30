import asyncio
from playwright.async_api import async_playwright

URL = 'http://127.0.0.1:4173/'
OUT = '/workspace/aegae-odiga/docs/screenshots'
ERRORS = []


async def main():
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
        await page.wait_for_timeout(5000)  # 지도 타일 로딩

        # 1) 지도 — 전체 탭(허니 골드) + 6색 카테고리 핀 + 미니 카드
        await page.screenshot(path=f'{OUT}/map.png')
        print('map ok')

        # 2) 목록
        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(900)
        await page.screenshot(path=f'{OUT}/list.png')
        print('list ok')

        # 3) 상세 시트 (목록 첫 카드)
        await page.locator('.card').first.click()
        await page.wait_for_timeout(2200)
        await page.screenshot(path=f'{OUT}/detail.png')
        print('detail ok')

        await page.locator('.sheet__scroll').evaluate("el => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' })")
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/detail-lower.png')
        print('detail-lower ok')
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(600)

        # 4) 애기어디가(스카이 블루) + 지역행사 카테고리 — 행사 카드/날짜 배지 확인
        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(600)
        await page.get_by_role('tab', name='애기어디가').click()
        await page.wait_for_timeout(700)
        await page.get_by_role('button', name='지역행사', exact=True).click()
        await page.wait_for_timeout(900)
        await page.screenshot(path=f'{OUT}/events.png')
        print('events ok')

        # 5) 행사 상세 — 기간 카드
        await page.locator('.card').first.click()
        await page.wait_for_timeout(1200)
        await page.screenshot(path=f'{OUT}/event-detail.png')
        print('event-detail ok')
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(500)
        await page.get_by_role('button', name='지도').click()
        await page.wait_for_timeout(600)

        # 6) 지도에서 강아지어디가(코랄) 모드
        await page.get_by_role('button', name='전체', exact=True).click()
        await page.wait_for_timeout(400)
        await page.get_by_role('tab', name='강아지어디가').click()
        await page.wait_for_timeout(2000)
        await page.screenshot(path=f'{OUT}/map-dog-mode.png')
        print('dog mode ok')

        # 6-1) 체험관 상세 — 민트 틸 카테고리 색 확인
        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(500)
        await page.get_by_role('button', name='체험관', exact=True).click()
        await page.wait_for_timeout(900)
        await page.screenshot(path=f'{OUT}/experience.png')
        await page.locator('.card').first.click()
        await page.wait_for_timeout(1200)
        await page.screenshot(path=f'{OUT}/experience-detail.png')
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(500)
        await page.get_by_role('button', name='지도').click()
        await page.wait_for_timeout(600)

        # 7) 조건 필터 + 제보
        await page.get_by_role('button', name='조건 필터 열기').click()
        await page.wait_for_timeout(800)
        await page.screenshot(path=f'{OUT}/map-filter.png')
        print('filter ok')
        await page.get_by_role('button', name='조건 필터 접기').click()
        await page.wait_for_timeout(400)

        await page.get_by_role('button', name='제보').click()
        await page.wait_for_timeout(900)
        await page.screenshot(path=f'{OUT}/report.png')
        print('report ok')

        # 레이아웃 검사: 가로 스크롤 / 화면 밖으로 넘친 요소
        overflow = await page.evaluate("""() => {
          const bad = [];
          document.querySelectorAll('body *').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return;
            if (r.right > window.innerWidth + 1 || r.left < -1) {
              const cs = getComputedStyle(el);
              if (cs.position === 'fixed' || el.closest('.leaflet-pane')) return;
              bad.push(el.className + ' | left=' + Math.round(r.left) + ' right=' + Math.round(r.right));
            }
          });
          return { docW: document.documentElement.scrollWidth, winW: window.innerWidth, bad: bad.slice(0, 12) };
        }""")
        print('layout:', overflow)

        await browser.close()
        print('console issues:', ERRORS[:10] if ERRORS else 'none')


asyncio.run(main())
