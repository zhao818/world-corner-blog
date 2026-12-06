from pathlib import Path
import json
from urllib.parse import parse_qs, urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path('static').resolve()
origin = 'http://math-study.test'
fixture = """
window.studyGenerated = [];
const original = MathEngine.generateSkillQuestion;
function example(skill,n) {
  return {skillId:skill,type:'choice',typeLabel:'选择题',promptHtml:skill+' · 练习 '+n,
    options:[{value:'yes',labelHtml:'正确选项'},{value:'no',labelHtml:'干扰选项'}],answer:'yes',
    hint:'观察条件',explanationHtml:'核对思路'};
}
MathEngine.generateLevelQuestions = () => [1,1,2,3].map(n=>example('ratio_basics',n));
MathEngine.generateSkillQuestion = function(skill) {
  if (window.useRealStudyQuestions) return original(skill);
  studyGenerated.push(skill);
  return example(skill,studyGenerated.length+100);
};
"""
def route(r):
    u = urlsplit(r.request.url)
    if u.netloc != 'math-study.test': return r.abort()
    p = (root / u.path.lstrip('/')).resolve()
    if p.is_dir(): p /= 'index.html'
    if root not in p.parents or not p.is_file(): return r.fulfill(status=404)
    if p.name == 'engine.js':
        return r.fulfill(body=p.read_text(encoding='utf8')+fixture,content_type='text/javascript; charset=utf-8')
    return r.fulfill(path=str(p))

def solve(page,n):
    for _ in range(n):
        page.locator('#quiz-interact .choice-btn').filter(has_text='正确选项').tap()
        page.locator('#btn-check-answer').tap()
        page.locator('#btn-next-question').tap()

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width in (320,360,412):
        page=browser.new_page(viewport={'width':width,'height':760},is_mobile=True,has_touch=True)
        page.set_default_timeout(7000)
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.route('**/*',route)
        skills=['ratio_simplify','negative_position','variable_evaluate','angle_sum','unit_rate','ratio_table','percent_visual','percent_of','percent_change']
        seed={'xp':75,'settings':{'mapView':'2d','sound':False,'voiceOver':False},
              'studyMembership':{'skills':{s:{'answers':['abc','def']} for s in skills}}}
        page.add_init_script("if (!localStorage.getItem('wc_math_quest_v1')) localStorage.setItem('wc_math_quest_v1',"+json.dumps(json.dumps(seed))+");")
        page.goto(origin+'/math/')
        page.locator('[data-target=profile]').tap()
        expect(page.locator('#study-member-status')).to_have_text('90 / 100 分')
        expect(page.locator('#study-plan-settings')).to_be_hidden()
        expect(page.locator('#study-developer-contact')).to_be_hidden()
        page.locator('[data-target=map]').tap()
        page.locator('#btn-continue-play').tap()
        page.locator('#btn-start-quiz').tap()
        solve(page,2)
        page.locator('#btn-quiz-hint').tap()
        solve(page,1)
        assert page.evaluate('MathStudyMembership.summary(MathStorage.get().studyMembership).points')==90
        solve(page,1)
        expect(page.locator('#complete-study-points')).to_contain_text('+10 学习积分')
        expect(page.locator('#complete-study-points')).to_contain_text('自动开通')
        page.locator('#complete-open-study').tap()
        expect(page.locator('#study-member-status')).to_have_text('已开通 · 100 分')
        expect(page.locator('#study-plan-settings')).to_be_visible()
        contact=page.locator('#study-developer-contact')
        expect(contact).to_be_visible()
        expect(page.locator('#study-developer-note')).to_contain_text('为你的账号定制学习方案')
        draft=urlsplit(contact.get_attribute('href'))
        assert draft.scheme=='mailto' and draft.path=='tianbingzhao1@gmail.com'
        fields=parse_qs(draft.query)
        assert fields['subject']==['数学冒险｜会员定制学习']
        assert '想学的课程或知识点' in fields['body'][0] and '希望怎么学' in fields['body'][0]
        assert 'isolated@example.invalid' not in fields['body'][0]
        page.locator('#study-course').select_option('core')
        page.locator('#study-unit').select_option('u2_negatives')
        page.locator('#study-level').select_option('u2_l1')
        page.locator('#study-minutes').select_option('5')
        page.locator('#study-view').select_option('focus')
        page.locator('#study-build').tap()
        expect(page.locator('#study-plan-preview')).to_contain_text('第 1 / 7 天')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('#study-assess').tap()
        expect(page.locator('#play-overlay')).to_have_class('play-overlay study-focus')
        expect(page.locator('#play-hearts-box')).to_be_hidden()
        assert page.evaluate('studyGenerated.slice(-3)')==['negative_position']*3
        solve(page,3)
        expect(page.locator('#complete-title')).to_have_text('学习诊断完成')
        page.locator('#complete-open-study').tap()
        page.locator('#study-begin').tap()
        if page.locator('#btn-start-quiz').is_visible(): page.locator('#btn-start-quiz').tap()
        solve(page,3)
        expect(page.locator('#complete-title')).to_have_text('今日专属练习完成！')
        page.locator('#complete-open-study').tap()
        expect(page.locator('#study-plan-preview')).to_contain_text('今日已完成')
        page.locator('#study-challenge').tap()
        solve(page,4)
        expect(page.locator('#complete-outfit')).to_contain_text('人中龙凤')
        expect(page.locator('#complete-outfit')).to_contain_text('鹤立鸡群')
        page.get_by_role('button',name='佩戴人中龙凤',exact=True).tap()
        page.locator('#complete-open-study').tap()
        page.reload()
        expect(page.locator('#hero-outfit-title')).to_have_text('人中龙凤')
        page.locator('[data-target=profile]').tap()
        page.locator('#study-member-card > summary').tap()
        expect(page.locator('#study-level')).to_have_value('u2_l1')
        expect(page.locator('#study-view')).to_have_value('focus')
        expect(page.locator('#study-plan-preview')).to_contain_text('今日已完成')
        page.locator('#study-course').select_option('g6')
        page.locator('#study-build').tap()
        page.evaluate('window.useRealStudyQuestions=true')
        page.locator('#study-assess').tap()
        expect(page.locator('#quiz-prompt')).not_to_be_empty()
        assert not errors, errors
        print(f'PASS {width}px: gate, hint/replay exclusion, 100-point unlock, focus, diagnosis, practice, challenge and reload; real grade-6 question')
        page.close()
