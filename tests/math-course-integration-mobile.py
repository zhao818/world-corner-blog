from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
import os

ROOT = Path(os.environ.get('MATH_QA_SITE', 'static')).resolve()
HOST = 'math-local.test'
def request(route):
    u = urlparse(route.request.url)
    if u.netloc != HOST: return route.abort()
    f = (ROOT / u.path.lstrip('/')).resolve()
    if f.is_dir(): f /= 'index.html'
    if ROOT not in f.parents or not f.is_file(): return route.fulfill(status=404)
    return route.fulfill(path=str(f))

with sync_playwright() as pw, pw.chromium.launch(executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE')) as browser:
    page = browser.new_page(viewport={'width':360,'height':680}, is_mobile=True, has_touch=True)
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.route('**/*', request)
    page.goto('http://'+HOST+'/math/')
    expect(page.locator('#course-rail [data-course]')).to_have_count(19)
    assert page.evaluate('MathCurriculum.getAllLevels().length') == 1056
    for cid, n in [('gk',3),('g1',6),('g2',10),('g3',11),('g4',13),('g5',9),('arith',6)]:
        page.locator(f'[data-course={cid}]').tap()
        page.wait_for_function('(id) => MathCurriculum.isCourseReady(id)', arg=cid)
        assert page.evaluate('(id) => MathContent.get(id).units.length', cid) == n
        page.locator('#btn-continue-play').tap()
        expect(page.locator('#stage-lesson')).to_be_visible()
        title = page.evaluate('(id) => MathContent.get(id).units[0].levels[0].title', cid)
        expect(page.locator('#lesson-title')).to_contain_text(title)
        page.locator('#btn-start-quiz').tap()
        expect(page.locator('#stage-quiz')).to_be_visible()
        assert page.locator('#quiz-interact').inner_text().strip() or page.locator('#quiz-interact svg').count()
        page.reload()
    assert page.evaluate("MathRewards.catalog(MathStorage.get(), 'skin').length") == 23
    page.locator('[data-course=g6]').tap()
    expect(page.locator('#hero-stage-badge')).to_contain_text('六年级')
    expect(page.locator('#map3d-canvas')).to_be_visible()
    page.locator('[data-view="2d"]').tap()
    expect(page.locator('#map3d-canvas')).to_be_hidden()
    page.wait_for_function("MathCurriculum.isCourseReady('g6')")
    assert page.evaluate("MathContent.get('g6').units.length") == 9
    page.locator('#btn-continue-play').tap()
    expect(page.locator('#stage-lesson')).to_be_visible()
    expect(page.locator('#lesson-title')).to_contain_text(page.evaluate("MathContent.get('g6').units[0].levels[0].title"))
    page.locator('#btn-start-quiz').tap()
    expect(page.locator('#stage-quiz')).to_be_visible()
    assert page.locator('#quiz-interact').inner_text().strip(), 'loaded lesson question must render'
    page.evaluate("""() => {
      const C=MathCurriculum, s=MathStorage.get(), ids=C.getCourse('g6').units;
      ids.forEach(id=>C.getUnitById(id).levels.forEach(l=>{
        s.completed[l.id]={stars:3,bestAcc:100,plays:1,perfect:true};
      }));
      s.completed.u1_l10={stars:2,bestAcc:84,plays:2};
      s.xp=145;
      delete s.outfit; // home upgrade must tolerate a pre-cosmetic save
      localStorage.setItem('wc_math_quest_v1',JSON.stringify(s));
    }""")
    page.reload()
    page.locator('[data-target=profile]').tap()
    page.locator('#math-outfit-card > summary').tap()
    page.locator('#outfit-skin-locked > summary').tap()
    expect(page.locator('#chapter-badge-count')).to_contain_text('已获得 10 /')
    expect(page.get_by_role('button',name='启明星图',exact=False)).to_be_enabled()
    expect(page.get_by_role('button',name='函数轨迹',exact=False)).to_be_disabled()
    expect(page.get_by_role('button',name='比例开拓者',exact=False)).to_be_enabled()
    page.get_by_role('button',name='启明星图',exact=False).tap()
    page.get_by_role('button',name='比例开拓者',exact=False).tap()
    page.locator('[data-target=map]').tap()
    expect(page.locator('#hero-outfit-title')).to_have_text('比例开拓者')
    expect(page.locator('#hero-outfit')).to_have_attribute('data-skin','nova')
    page.reload()
    assert page.evaluate("MathStorage.get().xp") == 145
    assert page.evaluate("MathStorage.get().completed.u1_l10.plays") == 2
    assert page.evaluate("MathStorage.get().outfit.skin.id") == 'journey_g6'
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    print('PASS: 360px 3D/2D course switch, 18 main courses + optional, 1056 levels, seven new first lessons, original lesson & quiz, old save, course skin/title, persistence')
