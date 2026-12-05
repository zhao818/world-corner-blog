from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json
root=Path(__file__).resolve().parents[1] / "static" / "math"
origin="https://worldcorner.xyz"
game=origin+"/math/"
script=(root/"js"/"app-update.js").read_text(encoding="utf-8")
main='<script src="js/app.js?v=v1"></script><script src="js/app-update.js?v=v1"></script>'
fixture='''<!doctype html><meta charset="utf-8"><div id="topbar"><div class="topbar-inner"></div></div>
<div id="tab-profile"></div><div id="play-overlay" hidden><div id="stage-complete" hidden></div></div>'''
bridge="""(native) => {
  window.Capacitor = { isNativePlatform: () => true, Plugins: {App:{ getInfo: async () =>
    ({id:'xyz.worldcorner.math', version:'1.0.6', build:'7'})}}};
  window.trace=[]; window.nextStage='ready';
  if (native) window.WorldCornerMathUpdater = {postMessage(raw){
    const m=JSON.parse(raw); window.trace.push(m.command);
    const answer=m.command==='download'?'downloading':m.command==='status'?window.nextStage:
      m.command==='install'?'permission':'confirm';
    setTimeout(()=>this.onmessage({data:JSON.stringify({id:m.id,stage:answer})}),20);
  }};
}"""
manifest={"apps":{"math":{"versionCode":8,"versionName":"1.0.7","fileName":"math-v1.0.7.apk","sizeMB":3}}}
with sync_playwright() as p:
    try: b=p.chromium.launch()
    except Exception: b=p.chromium.launch(channel="msedge")
    for native in (True, False):
        ctx=b.new_context(viewport={"width":360,"height":800})
        ctx.add_init_script(script=f"({bridge})({json.dumps(native)})")
        page=ctx.new_page()
        page.route("**/*", lambda r: r.fulfill(status=200,content_type="application/json",body=json.dumps(manifest)) if "version.json" in r.request.url
            else r.fulfill(status=200,content_type="text/html",body=fixture+main) if r.request.url==game or "web-update=" in r.request.url
            else r.fulfill(status=200,content_type="text/html",body=fixture+main.replace("app.js?v=v1","app.js?v=v2")) if "web-check=" in r.request.url
            else r.fulfill(status=200,content_type="application/javascript",body=script if "app-update.js" in r.request.url else ""))
        page.goto(game)
        top=page.locator("#math-app-update-btn")
        expect(top).to_contain_text("1.0.7")
        expect(page.locator("#math-app-update-modal-bg")).not_to_have_class("open")
        assert page.evaluate("trace") == []
        top.click()
        status=page.locator("#math-app-update-status")
        expect(status).to_contain_text("发现新版")
        dl=page.locator("#math-app-update-dl")
        expect(dl).to_have_text("更新到 v1.0.7" if native else "⬇️ 下载 v1.0.7")
        page.evaluate("document.querySelector('#play-overlay').hidden=false")
        dl.click()
        expect(status).to_contain_text("本局结束")
        assert page.url==game and page.evaluate("trace")==[]
        page.evaluate("document.querySelector('#stage-complete').hidden=false")
        if native:
            dl.click()
            expect(status).to_contain_text("正在应用内下载")
            page.get_by_role("button",name="关闭",exact=True).click()
            page.wait_for_timeout(1100)
            assert "install" not in page.evaluate("trace")
            top.click()
            expect(dl).to_have_text("立即安装")
            dl.click()
            expect(status).to_contain_text("系统需要授权")
            dl.click()
            expect(dl).to_have_text("确认安装")
            assert page.url==game
        else:
            expect(dl).to_have_attribute("href", "https://zhao818.github.io/world-corner-blog/downloads/apps/math-v1.0.7.apk")
        page.locator("#math-app-update-web").click()
        page.wait_for_url("**/*web-update=*")
        ctx.close()
    print("PASS: new shell, legacy fallback, defer live quiz, no auto-install on dismiss, permission and OS confirmation paths, web-only refresh")
