from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT = Path('static').resolve()
ORIGIN = 'http://math-profile.test'

def route(r):
    u = urlsplit(r.request.url)
    if u.netloc != 'math-profile.test':
        return r.abort()
    p = (ROOT / u.path.lstrip('/')).resolve()
    if p.is_dir():
        p /= 'index.html'
    if ROOT not in p.parents or not p.is_file():
        return r.fulfill(status=404)
    return r.fulfill(path=str(p))

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (320, 360, 412):
        page = browser.new_page(viewport={'width':width,'height':760}, is_mobile=True, has_touch=True)
        page.route('**/*', route)
        page.set_default_timeout(6000)
        page.goto(ORIGIN+'/math/')
        if width == 412:
            page.evaluate("""() => {
                const badges=MathCurriculum.BADGES.slice(0,9).map(b=>b.id);
                localStorage.setItem('wc_math_quest_v1',JSON.stringify({badges,xp:687,settings:{sound:true}}));
            }""")
            page.reload()
        page.locator('[data-target=profile]').tap()
        card=page.locator('#chapter-badges-card')
        cards = page.locator('#tab-profile')
        default_height=cards.evaluate('e=>Math.round(e.getBoundingClientRect().height)')
        assert default_height < 1300, (width, default_height)
        assert card.bounding_box()['height'] < 110
        expect(page.locator('#prof-xp')).to_have_text('687' if width==412 else '0')
        expect(page.locator('#math-cloud-card')).to_be_visible()
        expect(page.locator('#btn-open-feedback')).to_be_visible()
        expect(page.locator('#outfit-options')).to_be_hidden()
        expect(page.locator('#toggle-sound')).to_be_hidden()
        expect(page.locator('#btn-export-save')).to_be_hidden()
        expect(page.locator('#chapter-badge-count')).to_contain_text(('9' if width==412 else '0')+' / 170')
        expect(page.locator('.badge-item:not(.earned)')).to_have_count(0)
        card.locator(':scope > summary').tap()
        if width == 412:
            expect(page.locator('#badges-grid .earned')).to_have_count(6)
            expect(page.locator('#chapter-badge-more-grid')).to_be_hidden()
            page.locator('#chapter-badge-more > summary').tap()
            expect(page.locator('#chapter-badge-more-grid .earned').first).to_be_visible()
        else:
            expect(page.locator('#chapter-badge-empty')).to_be_visible()
        page.locator('#chapter-badge-locked > summary').tap()
        expect(page.locator('#chapter-badge-courses > details')).not_to_have_count(0)
        expect(page.locator('.badge-item:not(.earned)')).to_have_count(0)
        group=page.get_by_text('幼儿园',exact=False).and_(page.locator('#chapter-badge-courses summary'))
        group.tap()
        expect(page.locator('.badge-item:not(.earned)').first).to_be_visible()
        card.locator(':scope > summary').tap()
        expect(group).to_be_hidden()
        page.locator('#profile-preferences > summary').tap()
        expect(page.locator('label:has(#toggle-sound)')).to_be_visible()
        expect(page.locator('#wc-engagement-choice')).to_be_visible()
        page.locator('label:has(#toggle-sound)').tap()
        page.locator('#profile-preferences > summary').tap()
        page.locator('#profile-backup > summary').tap()
        expect(page.locator('#btn-export-save')).to_be_visible()
        expect(page.locator('#btn-import-save')).to_be_visible()
        page.locator('#profile-backup > summary').tap()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        print(f'PASS: {width}px profile; default height {default_height}px; badge groups, preferences, backup and feedback')
        page.close()
    browser.close()
