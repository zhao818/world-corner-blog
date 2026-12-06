from pathlib import Path
import json
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

root = Path('static').resolve()
origin = 'http://math-local.test'
boss_fixture = """
window.MathEngine.generateLevelQuestions = () => Array.from({length:6}, (_,i)=>({
 id:'fixture'+i, skillId:'angle_sum', type:'choice', typeLabel:'选择题',
 promptHtml:'1 + 1 = ?', options:[{value:'2',labelHtml:'2'},{value:'3',labelHtml:'3'}],
 answer:'2', explanationHtml:'2'
}));
"""
sound_probe = """
window.rewardCues = [];
var campaignComplete = window.MathSound.campaignComplete;
window.MathSound.campaignComplete = function(kind) {
  var prototype = AudioContext.prototype;
  var create = prototype.createOscillator;
  var notes = 0;
  prototype.createOscillator = function() { notes++; return create.call(this); };
  try { return campaignComplete(kind); }
  finally {
    prototype.createOscillator = create;
    window.rewardCues.push({ kind:kind, notes:notes });
  }
};
"""
def route_request(route):
    u = urlparse(route.request.url)
    if u.netloc != 'math-local.test':
        return route.abort()
    p = (root / u.path.lstrip('/')).resolve()
    if p.is_dir(): p /= 'index.html'
    if root not in p.parents or not p.is_file():
        return route.fulfill(status=404)
    if p.name == 'engine.js':
        return route.fulfill(body=p.read_text(encoding='utf8')+boss_fixture, content_type='text/javascript; charset=utf-8')
    if p.name == 'sound.js':
        return route.fulfill(body=p.read_text(encoding='utf8')+sound_probe, content_type='text/javascript; charset=utf-8')
    return route.fulfill(path=str(p))
def assert_progress(page):
    got,total = page.evaluate("""() => {
        const all = ['badge','skin'].flatMap(key=>MathRewards.catalog(MathStorage.get(),key));
        return [all.filter(a=>a.unlocked).length,all.length];
    }""")
    expect(page.locator('#outfit-progress')).to_have_text(f'已获得 {got} / {total} · 未解锁 {total-got}')
    expect(page.locator('#outfit-progress')).to_be_visible()
    return got

def battle(page, selector='#btn-continue-play'):
    page.locator(selector).tap()
    if page.locator('#btn-start-quiz').is_visible(): page.locator('#btn-start-quiz').tap()
    for i in range(6):
        page.locator('#quiz-interact .choice-btn').filter(has_text='2').tap()
        page.locator('#btn-check-answer').tap()
        page.locator('#btn-next-question').tap()
    expect(page.locator('#stage-complete')).to_be_visible()
    expect(page.locator('#comp-xp')).to_contain_text('点经验')
    expect(page.locator('#comp-xp')).not_to_contain_text('XP')
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width':360,'height':680}, is_mobile=True, has_touch=True)
    page.set_default_timeout(6000)
    errors = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.route('**/*',route_request)
    records = {f'u{u}_l{i}': {'stars':3,'plays':1,'bestAcc':100,'perfect':True} for u,n in [(1,10),(2,6),(3,6),(4,5)] for i in range(1,n+1)}
    seed = {'completed':records,'settings':{'mapView':'2d','sound':False,'voiceOver':False}}
    page.add_init_script("if (!localStorage.getItem('wc_math_quest_v1')) localStorage.setItem('wc_math_quest_v1',"+json.dumps(json.dumps(seed))+");")
    page.goto(origin+'/math/')
    page.locator('[data-target=profile]').tap()
    wardrobe = page.locator('#math-outfit-card')
    summary = wardrobe.locator(':scope > summary')
    expect(wardrobe).not_to_have_attribute('open','')
    expect(page.locator('#outfit-options')).to_be_hidden()
    start_rewards = assert_progress(page)
    assert wardrobe.bounding_box()['height'] < 110
    summary.tap()
    expect(page.locator('#outfit-badge-ready')).to_be_visible()
    expect(page.locator('#outfit-badge-list')).to_be_hidden()
    expect(page.locator('#outfit-skin-list')).to_be_hidden()
    page.locator('#outfit-badge-locked > summary').tap()
    page.locator('#outfit-skin-locked > summary').tap()
    expect(page.get_by_role('button',name='勾股建筑师',exact=False)).to_be_disabled()
    expect(page.get_by_role('button',name='书山青玉',exact=False)).to_be_disabled()
    expect(page.get_by_role('button',name='比例开拓者',exact=False)).to_be_enabled()
    preferences = page.locator('#profile-preferences')
    if not preferences.get_attribute('open') == '':
        preferences.locator(':scope > summary').tap()
    page.locator('label:has(#toggle-sound)').tap()
    page.locator('[data-target=map]').tap()
    battle(page)
    assert page.evaluate('rewardCues') == [{'kind':'skin','notes':5}]
    expect(page.locator('#complete-outfit')).to_contain_text('勾股建筑师')
    expect(page.locator('#complete-outfit')).to_contain_text('书山青玉')
    if os.environ.get('MATH_REWARD_SCREENSHOTS'):
        page.locator('#stage-complete').screenshot(path=str(Path(os.environ['MATH_REWARD_SCREENSHOTS']) / 'math-reward-settlement.png'))
    page.get_by_role('button',name='佩戴勾股建筑师',exact=True).tap()
    page.get_by_role('button',name='佩戴书山青玉',exact=True).tap()
    page.locator('#btn-complete-done').tap()
    expect(page.locator('#hero-outfit-title')).to_have_text('勾股建筑师')
    expect(page.locator('#hero-outfit-badge')).to_be_visible()
    expect(page.locator('#hero-outfit')).to_have_attribute('data-skin','jade')
    if os.environ.get('MATH_REWARD_SCREENSHOTS'):
        page.locator('#hero-card').screenshot(path=str(Path(os.environ['MATH_REWARD_SCREENSHOTS']) / 'math-reward-avatar.png'))
    page.reload()
    expect(page.locator('#hero-outfit')).to_have_attribute('data-skin','jade')
    expect(page.locator('#hero-outfit-title')).to_have_text('勾股建筑师')
    page.locator('[data-target=profile]').tap()
    expect(wardrobe).not_to_have_attribute('open','')
    expect(page.locator('#outfit-current')).to_contain_text('勾股建筑师')
    expect(page.locator('#outfit-current')).to_contain_text('书山青玉')
    assert assert_progress(page) == start_rewards + 2
    summary.tap()
    page.locator('#outfit-skin-locked > summary').tap()
    expect(page.get_by_role('button',name='代数星辉',exact=False)).to_be_disabled()
    preferences = page.locator('#profile-preferences')
    if not preferences.get_attribute('open') == '':
        preferences.locator(':scope > summary').tap()
    page.locator('label:has(#toggle-sound)').tap()
    no_badge = page.get_by_role('button',name='不佩戴',exact=False)
    no_badge.tap()
    expect(no_badge).to_be_focused()
    expect(wardrobe).to_have_attribute('open','')
    expect(page.locator('#outfit-skin-locked')).to_have_attribute('open','')
    expect(page.locator('#outfit-current')).to_contain_text('未佩戴称号')
    summary.tap()
    expect(page.locator('#outfit-options')).to_be_hidden()
    page.locator('[data-target=map]').tap()
    expect(page.locator('#hero-outfit-badge')).to_be_hidden()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'mobile horizontal overflow'
    battle(page)
    expect(page.locator('#complete-outfit')).to_be_hidden()
    assert page.evaluate('rewardCues') == [{'kind':'clear','notes':0}]
    assert not errors, errors
    print('PASS: 360px mobile, legacy rewards, real settlement, lock, equip, refresh, unequip, one stage melody and muted ordinary clear')

    for width in (320, 412):
        narrow = browser.new_page(viewport={'width':width,'height':700}, is_mobile=True, has_touch=True)
        narrow.route('**/*',route_request)
        narrow.add_init_script("""window.Capacitor = {isNativePlatform:()=>true,Plugins:{App:{getInfo:async()=>({id:'xyz.worldcorner.math',version:'1.0.6',build:'7'})}}};
        localStorage.setItem('wc_math_quest_v1',JSON.stringify({xp:987654}));""")
        narrow.goto(origin+'/math/')
        expect(narrow.locator('#btn-xp')).to_contain_text('经验')
        expect(narrow.locator('#stat-xp')).to_have_text('987654')
        expect(narrow.locator('#math-app-update-btn')).to_be_visible()
        assert narrow.locator('#btn-hearts').bounding_box()['x'] + narrow.locator('#btn-hearts').bounding_box()['width'] <= width
        narrow.locator('#btn-xp').tap()
        expect(narrow.get_by_text('闯关经验用来升段位、上榜；学习积分另算，用来开通学习会员。',exact=True)).to_be_visible()
        narrow.locator('[data-target=profile]').tap()
        narrow_summary = narrow.locator('#math-outfit-card > summary')
        expect(narrow.locator('#outfit-options')).to_be_hidden()
        assert assert_progress(narrow) == 0
        narrow_summary.focus()
        narrow.keyboard.press('Space')
        expect(narrow.locator('#outfit-options')).to_be_visible()
        narrow.locator('#outfit-badge-locked > summary').tap()
        expect(narrow.locator('#outfit-badge-list')).to_be_visible()
        assert narrow.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        narrow.close()
    print('PASS: 320px and 412px, keyboard disclosure and narrow layout')
