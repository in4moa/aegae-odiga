import asyncio
from playwright.async_api import async_playwright

URL = 'http://127.0.0.1:4173/'


async def main():
    errors = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale='ko-KR')
        page = await ctx.new_page()
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto(URL, wait_until='networkidle')
        await page.wait_for_timeout(4000)

        print('markers:', await page.locator('.aegae-pin').count())

        # 1) 지도 핀 클릭 -> 상세 시트
        await page.locator('.aegae-pin').nth(3).click()
        await page.wait_for_timeout(900)
        print('sheet title:', await page.locator('.sheet__title').inner_text())
        print('map overlays hidden:', await page.locator('.map-count').count() == 0)
        # 시트 스크롤 -> 자료 블록 확인
        await page.eval_on_selector('.sheet__scroll', 'el => { el.scrollTop = el.scrollHeight }')
        await page.wait_for_timeout(300)
        print('sources visible:', await page.locator('.block--quiet').is_visible())
        await page.screenshot(path='/workspace/tmp/detail_bottom.png')
        # 닫기
        await page.locator('.sheet__grip').click()
        await page.wait_for_timeout(400)
        print('sheet closed:', await page.locator('.sheet').count() == 0)
        print('overlays back:', await page.locator('.map-count').count() == 1)

        # 2) 카테고리 필터
        await page.get_by_role('button', name='식당', exact=True).click()
        await page.wait_for_timeout(700)
        print('restaurant count text:', await page.locator('.map-count strong').inner_text())
        await page.get_by_role('button', name='카페', exact=True).click()
        await page.wait_for_timeout(600)
        print('cafe count:', await page.locator('.map-count strong').inner_text())

        # 3) 조건 칩
        await page.get_by_role('button', name='실내 동반').first.click()
        await page.wait_for_timeout(600)
        print('cafe+indoor:', await page.locator('.map-count strong').inner_text())

        # 4) 검색
        await page.get_by_label('장소 검색').fill('해운대')
        await page.wait_for_timeout(600)
        print('search result:', await page.locator('.map-count strong').inner_text())
        await page.get_by_label('지우기').click()

        # 5) 지역 / 목록 / 제보 탭 전환
        await page.get_by_role('button', name='서울').click()
        await page.wait_for_timeout(500)
        print('seoul:', await page.locator('.map-count strong').inner_text())
        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(500)
        print('list cards:', await page.locator('.card').count())
        await page.get_by_role('button', name='제보').click()
        await page.wait_for_timeout(500)
        # 폼 저장 흐름
        await page.get_by_placeholder('예: 해운대 바다뷰 카페').fill('테스트 카페')
        await page.get_by_placeholder('도로명 주소').fill('서울 어딘가 1')
        await page.get_by_role('button', name='제보 남기기').click()
        await page.wait_for_timeout(500)
        print('flash:', (await page.locator('.flash').inner_text())[:40])
        print('saved list:', await page.locator('.report__item').count())

        await page.screenshot(path='/workspace/tmp/report_filled.png')

        print('console errors:', errors[:5])
        await b.close()


asyncio.run(main())
