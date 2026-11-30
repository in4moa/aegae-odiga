import asyncio
import json
from playwright.async_api import async_playwright

URL = 'http://127.0.0.1:4173/'
OUT = '/workspace/aegae-odiga/docs/screenshots'
ERRORS = []


async def freeze_pop(page, delay='-0.16s'):
    """0.45초짜리 팝 애니메이션을 중간 프레임에서 잠깐 멈춰 사진으로 남긴다."""
    await page.evaluate(
        """(d) => { document.querySelectorAll('.emoji-pop').forEach(el => {
             el.style.animationDelay = d; el.style.animationPlayState = 'paused'; }) }""",
        delay,
    )


async def scroll_home(page, top):
    await page.locator('.home-scroll').evaluate(
        "(el, t) => el.scrollTo({ top: t, behavior: 'instant' })", top
    )
    await page.wait_for_timeout(450)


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
        await page.wait_for_timeout(1400)

        # 0) 첫 화면 = 홈 (찜 0개)
        print('첫 화면 탭:', (await page.locator('.tab.is-on').inner_text()).strip())
        await page.screenshot(path=f'{OUT}/home.png')
        print('home ok')

        # 홈 아래쪽(빈 찜 · 테마 · 대표 스팟)
        await scroll_home(page, 560)
        await page.screenshot(path=f'{OUT}/home-sections.png')
        print('home-sections ok')

        await page.get_by_role('heading', name='많이 찾는 대표 스팟').scroll_into_view_if_needed()
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/home-popular.png')
        print('home-popular ok')

        # 1) 스포트라이트 카드에서 찜 → 하트 스티커 팝
        await scroll_home(page, 0)
        await page.locator('.spot .like').nth(0).click()
        await page.wait_for_timeout(70)
        await freeze_pop(page)
        await page.screenshot(path=f'{OUT}/home-like-pop.png')
        print('home-like-pop ok')
        await page.wait_for_timeout(500)
        await page.locator('.spot .like').nth(1).click()
        await page.wait_for_timeout(450)

        # 2) 지도 — 미니 카드의 ♡ (찜 전에 한 번 찍고, 찜한 뒤 다시)
        await page.locator('.tab', has_text='지도').click()
        await page.wait_for_timeout(4500)
        await page.screenshot(path=f'{OUT}/map.png')
        print('map ok / mini 찜:', await page.locator('.mini__like').get_attribute('aria-pressed'))
        await page.locator('.mini__like').click()
        await page.wait_for_timeout(600)
        print('mini 찜 후:', await page.locator('.mini__like').get_attribute('aria-pressed'))

        # 3) 목록 — 카드 ♡ + '찜한 곳만 보기' 칩
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(800)
        await page.locator('.card__like').nth(2).click()
        await page.wait_for_timeout(450)
        print('list hearts on:', await page.locator('.card .like.is-on').count())
        await page.screenshot(path=f'{OUT}/list.png')
        print('list ok')

        # 4) 상세 시트 — 찜한 카드로 열어 상단 ♡ 가 ❤️ 로 채워진 화면
        await page.locator('.card.is-liked .card__open').first.click()
        await page.wait_for_timeout(1900)
        await page.screenshot(path=f'{OUT}/detail.png')
        print('detail ok / sheet 찜:', await page.locator('.sheet__like').get_attribute('aria-pressed'))
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(600)
        # 찜 꺼진 곳 상세도 한 장 (상세 헤더의 ♡/❤️ 대비 확인)
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(800)
        await page.locator('.card:not(.is-liked) .card__open').first.click()
        await page.wait_for_timeout(1500)
        await page.screenshot(path=f'{OUT}/detail-unliked.png')
        print('detail-unliked ok / sheet 찜:', await page.locator('.sheet__like').get_attribute('aria-pressed'))
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(600)

        # 5) '찜한 곳만 보기'
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(700)
        await page.locator('.likepill').click()
        await page.wait_for_timeout(650)
        print('찜한 곳만 보기 결과:', await page.locator('.card').count())
        await page.screenshot(path=f'{OUT}/list-liked.png')
        print('list-liked ok')
        await page.locator('.likepill').click()
        await page.wait_for_timeout(400)

        # 6) 찜이 쌓인 홈 — 내가 찜한 곳
        await page.locator('.tab', has_text='홈').click()
        await page.wait_for_timeout(900)
        await page.screenshot(path=f'{OUT}/home-liked-top.png')
        await page.get_by_role('heading', name='내가 찜한 곳').scroll_into_view_if_needed()
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/home-liked.png')
        print('home-liked ok / 찜 카드 수:', await page.locator('.liked').count())

        # 7) 홈 빠른 메뉴 → 목록 필터 이동
        await page.locator('.tab', has_text='홈').click()
        await page.wait_for_timeout(500)
        await page.locator('.quick__item').nth(3).click()  # 공원
        await page.wait_for_timeout(900)
        print('빠른 메뉴 → 목록:', (await page.locator('.chip--cat.is-on').inner_text()).strip(), '/', await page.locator('.card').count(), '곳')
        await page.screenshot(path=f'{OUT}/home-quick-list.png')

        # 8) 새로고침 후에도 찜이 남는지 (localStorage 영속화)
        await page.reload(wait_until='networkidle')
        await page.wait_for_timeout(1200)
        print('reload 후 localStorage:', await page.evaluate("localStorage.getItem('aegae-odiga:likes:v1')"))
        await scroll_home(page, 900)
        print('reload 후 찜 카드 수:', await page.locator('.liked').count())

        # 9) 부가 화면 — 행사 목록·행사 상세·지도 필터·핀 배지·제보·빈 목록
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(600)
        await page.locator('.chips > .chip', has_text='전국').click()
        await page.wait_for_timeout(500)
        await page.locator('.chips > .chip', has_text='지역행사').click()
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/events.png')
        print('events ok')
        await page.locator('.card__open').first.click()
        await page.wait_for_timeout(1600)
        await page.screenshot(path=f'{OUT}/event-detail.png')
        print('event-detail ok')
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(600)

        await page.locator('.tab', has_text='지도').click()
        await page.wait_for_timeout(2500)
        await page.screenshot(path=f'{OUT}/pin-badge.png')
        print('pin-badge ok')
        await page.get_by_role('button', name='조건 필터 열기').click()
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/map-filter.png')
        print('map-filter ok')
        await page.get_by_role('button', name='조건 필터 접기').click()
        await page.wait_for_timeout(400)

        await page.locator('.tab', has_text='제보').click()
        await page.wait_for_timeout(800)
        await page.screenshot(path=f'{OUT}/report.png')
        print('report ok')

        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(500)
        await page.get_by_role('button', name='전체', exact=True).last.click()
        await page.wait_for_timeout(400)
        await page.get_by_label('장소 검색').fill('없는동네')
        await page.wait_for_timeout(700)
        await page.screenshot(path=f'{OUT}/empty.png')
        print('empty ok')
        await page.get_by_label('지우기').click()
        await page.wait_for_timeout(400)

        # 레이아웃 검사 — 4탭 잘림/가로 넘침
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
              if (cs.position === 'fixed' || el.closest('.leaflet-pane') || el.closest('.rail')) return;
              bad.push(el.className + ' | left=' + Math.round(r.left) + ' right=' + Math.round(r.right));
            }
          });
          return { tabs, docW: document.documentElement.scrollWidth, winW: window.innerWidth, bad: bad.slice(0, 12) };
        }"""
        )
        print('layout:', json.dumps(layout, ensure_ascii=False))

        broken = await page.evaluate(
            """() => Array.from(document.images)
            .filter(i => !i.complete || i.naturalWidth === 0)
            .map(i => i.currentSrc || i.src)"""
        )
        print('broken images:', broken)

        await browser.close()
        print('console issues:', ERRORS[:10] if ERRORS else 'none')


asyncio.run(main())
