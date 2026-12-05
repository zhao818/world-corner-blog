"""Mobile Chromium regression for the podium's ghost challenge link. No production requests."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

ROOT = Path('static').resolve()
ORIGIN = 'https://math-local.test'
HOOK = """  root.showTestGhostPodium = function () {
    ensureOverlay();
    overlayEl.hidden = false;
    race = {mode:'ai', unitId:'u1_ratios', timeline:[]};
    renderPodiumPage('win', 200, 100, null, null, 5, 40, {xpEarned:5});
  };
  root.MathPartyApp = {"""

def local_only(route):
    url = urlparse(route.request.url)
    if url.netloc != 'math-local.test':
        return route.abort()
    f = (ROOT / url.path.lstrip('/')).resolve()
    if f.is_dir():
        f /= 'index.html'
    if ROOT not in f.parents or not f.is_file():
        return route.fulfill(status=404)
    if f.name == 'party-app.js':
        source = f.read_text(encoding='utf-8')
        assert source.count('  root.MathPartyApp = {') == 1
        return route.fulfill(body=source.replace('  root.MathPartyApp = {', HOOK),
                             content_type='text/javascript; charset=utf-8')
    return route.fulfill(path=str(f))

with sync_playwright() as pw, pw.chromium.launch() as browser:
    page = browser.new_page(viewport={'width':360,'height':680}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.route('**/*', local_only)
    page.goto(ORIGIN+'/math/')
    page.evaluate("""() => {
      window.uploads = []; window.clip = []; window.shares = [];
      MathPartyAPI.uploadGhost = record => {
        uploads.push(record.ghostId);
        if (uploads.length === 1) return Promise.reject(new Error('offline'));
        if (uploads.length === 2) return Promise.resolve({}); // No server-confirmed ID.
        return new Promise(resolve => { window.finishUpload = resolve; });
      };
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
        writeText: text => {
          if (!window.allowCopy) return Promise.reject(new DOMException('denied','NotAllowedError'));
          clip.push(text); return Promise.resolve();
        }
      }});
      Object.defineProperty(navigator,'share',{configurable:true,value: info => {
        shares.push(info.url);
        return Promise.reject(new DOMException('cancelled','AbortError'));
      }});
      window.open = () => { throw new Error('unexpected browser launch'); };
      showTestGhostPodium();
    }""")
    generate = page.locator('#btn-save-ghost')
    status = page.locator('#ghost-share-status')
    link = page.get_by_role('textbox',name='挑战链接')
    copy = page.get_by_role('button',name='复制链接',exact=True)
    share = page.get_by_role('button',name='分享',exact=True)
    expect(link).to_be_hidden()
    for _ in range(2):
        generate.tap()
        expect(status).to_contain_text('录像已保存在本机，但挑战链接未生成')
        expect(link).to_be_hidden()
        assert page.evaluate('MathStorage.getParty().ghosts.length') == 1
    generate.tap()
    expect(generate).to_be_disabled()
    assert page.evaluate('new Set(uploads).size') == 1
    page.evaluate("finishUpload({ghostId:'published test'})")
    expect(link).to_have_value(ORIGIN+'/math/?ghost=published%20test')
    assert page.evaluate('clip.length === 0 && shares.length === 0')
    copy.tap()
    expect(status).to_contain_text('手动复制')
    expect(link).to_be_visible()
    assert link.evaluate('(el) => el.selectionEnd - el.selectionStart') == len(link.input_value())
    page.evaluate('window.allowCopy = true')
    copy.tap()
    expect(status).to_have_text('挑战链接已复制。')
    share.tap()
    assert page.evaluate('clip[0] === shares[0]')
    assert page.url == ORIGIN+'/math/'
    assert len(page.context.pages) == 1
    assert not errors, errors
    print('PASS mobile podium: failed upload, missing ID, retry, copy rejected/manual selection, copy success, explicit share, no navigation')
