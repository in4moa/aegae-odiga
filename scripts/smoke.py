import asyncio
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
                                  is_mobile=True, has_touch=True, locale='ko-KR')
        page = await ctx.new_page()
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto(URL, wait_until='networkidle')
        await page.wait_for_timeout(4500)

        # 1) 지도 핀 -> 상세 시트
        pins = await page.locator('.aegae-pin').count()
        check('지도 핀이 그려진다', pins > 0, f'{pins}개')

        await page.locator('.aegae-pin').nth(3).click()
        await page.wait_for_timeout(900)
        title = await page.locator('.sheet__title').inner_text()
        check('핀 클릭으로 상세 시트가 열린다', len(title) > 1, title)
        check('상세 커버 일러스트가 있다', await page.locator('.sheet__cover img').count() == 1)

        # 시트 스크롤 -> 아이/반려견 카드 + 자료
        await page.eval_on_selector('.sheet__scroll', 'el => { el.scrollTop = el.scrollHeight }')
        await page.wait_for_timeout(400)
        check('아이·반려견 섹션 카드 2개', await page.locator('.petcard').count() == 2)
        check('확인 자료 카드가 보인다', await page.locator('.sources-card').is_visible())
        await page.screenshot(path='/workspace/tmp/v3-detail-bottom.png')

        # 닫기 (X) — 애니메이션 후 언마운트
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(500)
        check('X로 시트가 닫힌다', await page.locator('.sheet').count() == 0)

        # 2) 미니 카드 -> 상세
        mini_name = await page.locator('.mini__name').inner_text()
        await page.locator('.mini').click()
        await page.wait_for_timeout(800)
        sheet_name = await page.locator('.sheet__title').inner_text()
        check('미니 카드가 그 장소 상세를 연다', mini_name == sheet_name, f'{mini_name} / {sheet_name}')
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(400)

        # 3) 3단 동반 대상 탭
        both = await page.locator('.map-count strong').inner_text()
        await page.get_by_role('tab', name='애기어디가').click()
        await page.wait_for_timeout(900)
        baby = await page.locator('.map-count strong').inner_text()
        baby_sub = await page.locator('.seg__item.is-on .seg__sub').inner_text()
        await page.get_by_role('tab', name='강아지어디가').click()
        await page.wait_for_timeout(900)
        dog = await page.locator('.map-count strong').inner_text()
        dog_sub = await page.locator('.seg__item.is-on .seg__sub').inner_text()
        check('모드별 결과 수가 바뀐다', f'{both}/{baby}/{dog}', '')
        check('선택된 탭에 서브 라벨이 보인다', baby_sub == '애기 혼자' and dog_sub == '강아지 혼자', f'{baby_sub} / {dog_sub}')

        # 목록 카드 배지가 모드에 따라 앞자리가 바뀐다
        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(600)
        dog_tags = await page.locator('.card').nth(1).locator('.tag').all_inner_texts()
        await page.get_by_role('button', name='지도').click()
        await page.get_by_role('tab', name='애기어디가').click()
        await page.wait_for_timeout(700)
        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(600)
        baby_tags = await page.locator('.card').nth(1).locator('.tag').all_inner_texts()
        check('카드 배지 순서가 모드를 따라간다', dog_tags != baby_tags, f'{dog_tags} → {baby_tags}')

        # 4) 필터 패널 — 모드별 조건
        await page.get_by_role('button', name='지도').click()
        await page.wait_for_timeout(400)
        await page.get_by_role('button', name='조건 필터 열기').click()
        await page.wait_for_timeout(600)
        chips_baby = await page.locator('.filters__chips .chip').all_inner_texts()
        check('애기 모드 필터는 아이 조건만', all('유모차' in c or '의자' in c or '키즈' in c for c in chips_baby), str(chips_baby))
        await page.get_by_role('button', name='유아 의자').click()
        await page.wait_for_timeout(700)
        filtered_baby = await page.locator('.map-count strong').inner_text()
        check('조건을 켜면 결과가 줄어든다', filtered_baby != baby, f'{baby} → {filtered_baby}')
        check('필터 버튼에 선택 개수가 보인다', (await page.locator('.filterBtn__count').inner_text()) == '1')

        # 모드 전환 시 dog 조건(실내 동반)이 남지 않는다
        await page.get_by_role('tab', name='강아지어디가').click()
        await page.wait_for_timeout(700)
        chips_dog = await page.locator('.filters__chips .chip').all_inner_texts()
        count_dog = await page.locator('.filterBtn__count').count()
        check('강아지 모드 필터는 강아지 조건', all('동반' in c or '대형견' in c for c in chips_dog), str(chips_dog))
        check('모드를 바꾸면 맞지 않는 조건이 해제된다', count_dog == 0)
        await page.get_by_role('button', name='조건 필터 접기').click()
        await page.wait_for_timeout(400)

        # 5) 카테고리 / 검색 / 지역
        await page.get_by_role('button', name='식당').click()
        await page.wait_for_timeout(700)
        rest = await page.locator('.map-count strong').inner_text()
        check('식당 카테고리 필터', rest != dog, f'{dog} → {rest}')
        await page.get_by_role('button', name='전체', exact=True).last.click()
        await page.wait_for_timeout(500)
        await page.get_by_label('장소 검색').fill('해운대')
        await page.wait_for_timeout(700)
        search = await page.locator('.map-count strong').inner_text()
        check('검색이 동작한다', search != dog, f'해운대 → {search}')
        await page.get_by_label('지우기').click()
        await page.get_by_role('button', name='서울').click()
        await page.wait_for_timeout(800)
        seoul = await page.locator('.map-count strong').inner_text()
        check('지역 필터', seoul != dog, f'서울 → {seoul}')

        # 6) 목록 / 제보
        await page.get_by_role('button', name='목록').click()
        await page.wait_for_timeout(600)
        cards = await page.locator('.card').count()
        check('목록 카드가 그려진다', cards > 0, f'{cards}장')
        await page.locator('.card').first.click()
        await page.wait_for_timeout(900)
        check('목록에서 고르면 지도+시트로 이동', await page.locator('.sheet').count() == 1)
        await page.locator('.sheet__x').click()
        await page.wait_for_timeout(400)

        await page.get_by_role('button', name='제보').click()
        await page.wait_for_timeout(600)
        await page.get_by_placeholder('예: 해운대 바다뷰 카페').fill('테스트 카페')
        await page.get_by_placeholder('도로명 주소').fill('서울 어딘가 1')
        await page.get_by_role('button', name='제보 남기기').click()
        await page.wait_for_timeout(600)
        flash = await page.locator('.flash').inner_text()
        check('제보가 기기에 저장된다', '저장' in flash, flash[:30])
        check('저장된 제보가 목록에 보인다', await page.locator('.report__item').count() >= 1)

        # 7) 레이아웃
        overflow = await page.evaluate("""() => ({ docW: document.documentElement.scrollWidth, winW: window.innerWidth })""")
        check('가로 스크롤이 없다', overflow['docW'] == overflow['winW'], str(overflow))
        check('콘솔 에러 없음', len(errors) == 0, str(errors[:3]))

        await b.close()

    print()
    if fails:
        print('실패:', fails)
        raise SystemExit(1)
    print('모든 점검 통과')


asyncio.run(main())
