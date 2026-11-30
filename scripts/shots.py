import asyncio
from playwright.async_api import async_playwright

URL = 'http://127.0.0.1:4173/'
OUT = '/workspace/aegae-odiga/docs/screenshots'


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
        await page.goto(URL, wait_until='networkidle')
        await page.wait_for_timeout(4500)  # 지도 타일 로딩

        await page.screenshot(path=f'{OUT}/map.png')
        print('map ok')

        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/list.png')
        print('list ok')

        await page.locator('.card').first.click()
        await page.wait_for_timeout(1600)
        await page.screenshot(path=f'{OUT}/detail.png')
        print('detail ok')

        await page.get_by_role('button', name='제보').click()
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/report.png')
        print('report ok')

        # 콘솔 오류 확인
        await browser.close()


asyncio.run(main())
