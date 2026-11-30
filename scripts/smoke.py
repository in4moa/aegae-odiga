import asyncio
import re
from playwright.async_api import async_playwright

URL = 'http://127.0.0.1:4173/'


async def main():
    errors = []
    fails = []

    def check(label, ok, extra=''):
        print(('PASS ' if ok else 'FAIL ') + label + (f' — {extra}' if extra else ''))
        if not ok:
            fails.append(label)

    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale='ko-KR',
                                  timezone_id='Asia/Seoul')
        page = await ctx.new_page()
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto(URL, wait_until='networkidle')
        await page.wait_for_timeout(1200)

        # ── A. 첫 화면 = 홈, 하단 4탭 ─────────────────────────
        first_tab = (await page.locator('.tab.is-on').inner_text()).strip()
        check('첫 화면이 홈 탭이다', first_tab == '홈', first_tab)

        tabs = await page.evaluate(
            """() => [...document.querySelectorAll('.tab')].map(t => {
                 const r = t.getBoundingClientRect();
                 return { label: t.innerText.trim(), left: Math.round(r.left), right: Math.round(r.right),
                          clipped: t.scrollWidth > t.clientWidth + 1 };
               })"""
        )
        check('하단 탭이 4개', len(tabs) == 4, str([t['label'] for t in tabs]))
        check('탭 라벨이 잘리지 않는다', all(not t['clipped'] for t in tabs))
        check('탭이 화면 밖으로 넘치지 않는다', all(t['left'] >= 0 and t['right'] <= 390 for t in tabs), str(tabs[-1]))

        # ── B. 홈 섹션 구성 ────────────────────────────────
        check('스포트라이트 카드 3곳', await page.locator('.spot').count() == 3)
        check('6대 카테고리 빠른 메뉴', await page.locator('.quick__item').count() == 6)
        check('찜 0개 안내(스티커 2장)', await page.locator('.likeempty').count() == 1
              and await page.locator('.likeempty__pet').count() == 2)
        check('테마 큐레이션 2~3개', 2 <= await page.locator('.cura').count() <= 3,
              f'{await page.locator(".cura").count()}개')
        check('많이 찾는 대표 스팟', await page.locator('.pop').count() == 4)
        check('광고 표기는 광고주가 있을 때만',
              await page.locator('.spot__badge--ad').count() == 0,
              'sponsored 데이터 0곳')

        body = await page.evaluate('document.body.innerText')
        fake = re.search(r'★\s*\d|리뷰\s*[\d,]+\s*(개|건)?|(명|건)\s*(방문|이 찾)', body)
        check('허위 별점·리뷰 수가 없다', fake is None, fake.group(0) if fake else '지어낸 지표 없음')

        # ── C. 찜 0개 상태의 '찜한 곳만 보기' ─────────────────
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(600)
        await page.locator('.likepill').click()
        await page.wait_for_timeout(500)
        empty_title = await page.locator('.empty__title').inner_text()
        check('찜 0개면 빈 안내가 뜬다', '찜한 곳이 없어요' in empty_title, empty_title)
        await page.locator('.likepill').click()
        await page.wait_for_timeout(300)

        # ── D. 찜 담기 → localStorage → 새로고침 유지 ──────────
        await page.locator('.tab', has_text='홈').click()
        await page.wait_for_timeout(500)
        await page.locator('.spot .like').nth(0).click()
        await page.wait_for_timeout(400)
        on = await page.locator('.spot .like').nth(0).get_attribute('aria-pressed')
        stored = await page.evaluate("localStorage.getItem('aegae-odiga:likes:v1')")
        check('스포트라이트에서 찜이 켜진다', on == 'true', str(on))
        check('찜이 기기에 저장된다', stored is not None and len(stored) > 4, str(stored))
        await page.locator('.tab', has_text='홈').click()
        await page.get_by_role('heading', name='내가 찜한 곳').scroll_into_view_if_needed()
        await page.wait_for_timeout(400)
        check('홈 찜 섹션에 카드가 생긴다', await page.locator('.liked').count() == 1)

        await page.reload(wait_until='networkidle')
        await page.wait_for_timeout(1000)
        await page.get_by_role('heading', name='내가 찜한 곳').scroll_into_view_if_needed()
        await page.wait_for_timeout(400)
        check('새로고침 후에도 찜이 남는다', await page.locator('.liked').count() == 1)

        # ── E. 홈에서 상세 시트가 홈 위에 열린다 ────────────────
        await page.locator('.liked__open').first.click()
        await page.wait_for_timeout(900)
        check('홈에서 상세 시트가 열린다', await page.locator('.sheet').count() == 1)
        check('시트를 열어도 홈 탭에 남는다', (await page.locator('.tab.is-on').inner_text()).strip() == '홈')
        check('시트 상단 찜이 켜져 있다', await page.locator('.sheet__like').get_attribute('aria-pressed') == 'true')
        await page.locator('.sheet__like').click()
        await page.wait_for_timeout(400)
        check('시트에서 찜 해제', await page.locator('.sheet__like').get_attribute('aria-pressed') == 'false')
        await page.locator('.sheet__like').click()
        await page.wait_for_timeout(400)
        check('시트에서 다시 찜', await page.locator('.sheet__like').get_attribute('aria-pressed') == 'true')
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(500)

        # ── F. 빠른 메뉴 / 큐레이션 → 목록 이동 ─────────────────
        await page.locator('.tab', has_text='홈').click()
        await page.wait_for_timeout(400)
        quick_n = (await page.locator('.quick__item').nth(3).locator('.quick__count').inner_text()).replace('곳', '').strip()
        await page.locator('.quick__item').nth(3).click()  # 공원
        await page.wait_for_timeout(700)
        chip = (await page.locator('.chip--cat.is-on').inner_text()).strip()
        cards = await page.locator('.card').count()
        check('빠른 메뉴가 카테고리 필터를 걸고 목록을 연다', '공원' in chip, f'{chip} / {cards}곳')
        check('빠른 메뉴 숫자와 목록 결과가 같다', str(cards) == quick_n, f'{quick_n} → {cards}')

        # 강아지 모드에서는 체험관이 야외 동반 1곳뿐 — 홈 숫자도 1로 줄어야 한다
        await page.locator('.tab', has_text='홈').click()
        await page.wait_for_timeout(400)
        await page.get_by_role('tab', name='강아지어디가').click()
        await page.wait_for_timeout(600)
        exp_n = (await page.locator('.quick__item').nth(2).locator('.quick__count').inner_text()).replace('곳', '').strip()
        await page.locator('.quick__item').nth(2).click()
        await page.wait_for_timeout(700)
        exp_cards = await page.locator('.card').count()
        check('모드에 따라 빠른 메뉴 숫자가 실제 결과와 맞는다', str(exp_cards) == exp_n, f'체험관 {exp_n} → {exp_cards}')
        await page.locator('.tab', has_text='홈').click()
        await page.wait_for_timeout(400)
        await page.get_by_role('tab', name='전체').click()
        await page.wait_for_timeout(500)

        await page.locator('.tab', has_text='홈').click()
        await page.wait_for_timeout(400)
        cura_count = int((await page.locator('.cura').nth(0).locator('.cura__count').inner_text()).replace('곳', '').strip())
        await page.locator('.cura').nth(0).click()
        await page.wait_for_timeout(700)
        listed = await page.locator('.card').count()
        check('큐레이션 숫자와 목록 결과가 같다', cura_count == listed, f'{cura_count} → {listed}')
        region_on = (await page.locator('.chips > .chip.is-on').first.inner_text()).strip()
        check('큐레이션이 지역을 전국으로 푼다', region_on == '전국', region_on)

        # ── G. 지도 — 핀 · 미니 카드 · 찜 동기화 ─────────────────
        await page.locator('.tab', has_text='지도').click()
        await page.wait_for_timeout(4500)
        pins = await page.locator('.aegae-pin').count()
        check('지도 핀이 그려진다', pins > 0, f'{pins}개')
        await page.locator('.mini__like').click()
        await page.wait_for_timeout(500)
        mini_on = await page.locator('.mini__like').get_attribute('aria-pressed')
        check('미니 카드에서 찜이 켜진다', mini_on == 'true')
        await page.locator('.tab', has_text='목록').click()
        await page.wait_for_timeout(600)
        check('목록 카드와 찜이 동기화된다', await page.locator('.card.is-liked').count() >= 1)

        # 핀 → 상세
        await page.locator('.tab', has_text='지도').click()
        await page.wait_for_timeout(2000)
        await page.locator('.leaflet-marker-icon').first.click(force=True)
        await page.wait_for_timeout(900)
        check('핀으로 상세 시트가 열린다', await page.locator('.sheet__title').count() == 1,
              await page.locator('.sheet__title').inner_text())
        await page.eval_on_selector('.sheet__scroll', 'el => { el.scrollTop = el.scrollHeight }')
        await page.wait_for_timeout(400)
        check('아이·반려견 카드 2개', await page.locator('.petcard').count() == 2)
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(500)

        # ── H. 3단 모드 ───────────────────────────────────
        before = await page.locator('.map-count strong').inner_text()
        await page.get_by_role('tab', name='애기어디가').click()
        await page.wait_for_timeout(900)
        after = await page.locator('.map-count strong').inner_text()
        sub = await page.locator('.seg__item.is-on .seg__sub').inner_text()
        check('모드를 바꾸면 결과·서브라벨이 바뀐다', before != after or sub == '애기 혼자', f'{before} → {after} / {sub}')
        check('모드 색이 앱 전체에 흐른다', await page.locator('.app').get_attribute('data-mode') == 'baby')

        # ── I. 제보 ───────────────────────────────────────
        await page.locator('.tab', has_text='제보').click()
        await page.wait_for_timeout(600)
        await page.get_by_placeholder('예: 해운대 바다뷰 카페').fill('테스트 카페')
        await page.get_by_placeholder('도로명 주소').fill('서울 어딘가 1')
        await page.get_by_role('button', name='제보 남기기').click()
        await page.wait_for_timeout(600)
        flash = await page.locator('.flash').inner_text()
        check('제보가 기기에 저장된다', '저장' in flash, flash[:24])

        # ── J. 레이아웃 · 콘솔 ─────────────────────────────
        overflow = await page.evaluate('() => ({ docW: document.documentElement.scrollWidth, winW: window.innerWidth })')
        check('가로 스크롤이 없다', overflow['docW'] == overflow['winW'], str(overflow))
        check('콘솔 에러 없음', len(errors) == 0, str(errors[:3]))

        await b.close()

    print()
    if fails:
        print('실패:', fails)
        raise SystemExit(1)
    print('모든 점검 통과')


asyncio.run(main())
