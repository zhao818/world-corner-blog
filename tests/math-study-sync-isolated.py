from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from copy import deepcopy
ROOT=Path('static').resolve(); ORIGIN='http://math-sync.test'
state=None; version=0; events=[]; conflict=False
def route(r):
    global state,version,conflict
    u=urlsplit(r.request.url)
    if u.netloc=='site.worldcorner.xyz':
        m=r.request.method
        if u.path=='/api/user-auth/me' and m=='GET':
            return r.fulfill(json={'loggedIn':True,'user':{'email':'isolated@example.invalid'}})
        if u.path=='/api/user-sync/math' and m=='GET':
            events.append('pull')
            return r.fulfill(json={'version':version,'state':state})
        if u.path=='/api/user-sync/math' and m=='PUT':
            data=r.request.post_data_json
            if conflict:
                conflict=False
                state['studyMembership']['skills']['isolated_bonus']={'answers':['x1','x2'],'reviewed':False}
                version+=1
            if data.get('baseVersion') != version:
                events.append('conflict')
                return r.fulfill(status=409,json={'serverState':state,'serverVersion':version})
            state=deepcopy(data['state']); version+=1; events.append('push')
            return r.fulfill(json={'version':version})
        return r.abort()
    if u.netloc!='math-sync.test': return r.abort()
    p=(ROOT/u.path.lstrip('/')).resolve()
    if p.is_dir(): p/='index.html'
    if ROOT not in p.parents or not p.is_file(): return r.fulfill(status=404)
    return r.fulfill(path=str(p))
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    desktop=browser.new_page(viewport={'width':1260,'height':800})
    mobile=browser.new_page(viewport={'width':360,'height':760},is_mobile=True,has_touch=True)
    for page in (desktop,mobile):
        page.route('**/*',route)
        page.set_default_timeout(7000)
    desktop.add_init_script("""if (!localStorage.getItem('wc_math_quest_v1')) {
      const keys=['ratio_basics','ratio_simplify','ratio_table','unit_rate','percent_visual','percent_convert','percent_of','percent_change','direct_proportion','negative_position'];
      const skills=Object.fromEntries(keys.map(k=>[k,{answers:['a1','a2']}]));
      localStorage.setItem('wc_math_quest_v1',JSON.stringify({xp:374,studyMembership:{skills}}));
    }""")
    desktop.goto(ORIGIN+'/math/')
    desktop.locator('[data-target=profile]').click()
    expect(desktop.locator('#btn-cloud-sync-now')).to_be_enabled()
    desktop.locator('#study-member-card>summary').click()
    desktop.locator('#study-unit').select_option('u2_negatives')
    desktop.locator('#study-level').select_option('u2_l1')
    desktop.locator('#study-view').select_option('focus')
    desktop.locator('#study-build').click()
    expect(desktop.locator('#math-cloud-card')).to_contain_text('刚刚已同步')
    assert state and state['studyMembership']['plan']['view']=='focus'
    mobile.goto(ORIGIN+'/math/')
    mobile.locator('[data-target=profile]').tap()
    expect(mobile.locator('#btn-cloud-sync-now')).to_be_enabled()
    mobile.locator('#btn-cloud-sync-now').tap()
    expect(mobile.locator('#study-member-status')).to_have_text('已开通 · 100 分')
    expect(mobile.locator('#prof-xp')).to_have_text('374')
    mobile.locator('#study-member-card>summary').tap()
    expect(mobile.locator('#study-view')).to_have_value('focus')
    expect(mobile.locator('#study-level')).to_have_value('u2_l1')
    conflict=True
    mobile.locator('#study-minutes').select_option('15')
    mobile.locator('#study-build').tap()
    expect(mobile.locator('#study-member-status')).to_have_text('已开通 · 110 分')
    desktop.locator('#btn-cloud-sync-now').click()
    expect(desktop.locator('#study-member-status')).to_have_text('已开通 · 110 分')
    expect(desktop.locator('#study-minutes')).to_have_value('15')
    assert events.count('conflict') == 1 and len(state['studyMembership']['skills'])==11
    print('PASS: isolated two-context production client flow; 100-point entitlement and plan roundtrip; 409 conflict union, 110 points, no duplicates; no production requests')
