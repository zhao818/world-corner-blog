"""Offline mobile-browser regression for the tutor. Run: python tests/math-tutor-browser.py."""
import functools
import http.server
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1] / "static"


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


with http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Handler, directory=root)
) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for width in (320, 390):
            page = browser.new_page(viewport={"width": width, "height": 740}, is_mobile=True)
            page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
            page.goto(url + "/math/", wait_until="load")
            page.evaluate(r"""() => {
                const old = fetch;
                const event = (obj) => 'data: ' + JSON.stringify(obj) + '\n';
                const senders = [];
                window.tutorRequests = [];
                window.tutorContext = { levelTitle: '错题特训', question: {
                  promptHtml: '计算：−8 1/11 ÷ <span class="m-frac"><span class="m-num">9</span><span class="m-den">11</span></span> = ?',
                  type: 'entry', hint: '先把 −8 又 1/11 化成假分数。'
                } };
                window.realTutorOpen = MathTutor.open;
                MathTutor.init({ getContext: () => window.tutorContext });
                window.tutorEmit = (obj, close = false, index = senders.length - 1) => {
                  senders[index].enqueue(new TextEncoder().encode(close ? event(obj).trimEnd() : event(obj)));
                  if (close) senders[index].close();
                };
                window.tutorOffline = false;
                window.fetch = (url, opts) => {
                  if (!String(url).endsWith('/community/api/ai')) return old(url, opts);
                  tutorRequests.push(JSON.parse(opts.body).messages);
                  if (tutorOffline) return Promise.reject(new Error('offline fixture'));
                  return Promise.resolve(new Response(new ReadableStream({ start(c) { senders.push(c); } })));
                };
                MathTutor.open('第一步怎么做？');
            }""")
            ctx = page.locator("#tutor-context-bar")
            expect(ctx.locator(".m-frac")).to_have_count(2)
            expect(ctx.locator(".mixedNumber")).to_have_count(1)
            clear = page.locator("#btn-tutor-clear")
            assert clear.evaluate("(e) => getComputedStyle(e).whiteSpace") == "nowrap"
            body = page.locator(".tutor-stream-body").last
            page.evaluate(r"""tutorEmit({d:'**第一步**：把 \\(-8\\frac{1}{11}'})""")
            expect(body).to_have_text("第一步：把")
            page.evaluate(r"""tutorEmit({d:'\\) 化为 \\(-\\frac{89}{11}\\)。\n\\[\\frac{89}{11}\\times\\frac{11}{9}\\]\n再看 $x^{2}+\\sqrt{9}$，以及 1/3。<em>保留文本</em>。'})""")
            expect(body.locator("math mfrac")).to_have_count(4)
            expect(body.locator("math msup")).to_have_count(1)
            expect(body.locator("math msqrt")).to_have_count(1)
            expect(body.locator(".m-frac")).to_have_count(1)
            expect(body.locator("em")).to_have_count(0)
            assert body.locator("math").first.evaluate("(e) => e.getBoundingClientRect().height") > 8
            page.evaluate("tutorEmit({done:true}, true)")
            expect(page.locator("#btn-tutor-send")).to_be_enabled()
            first_prompt = page.evaluate("tutorRequests[0].at(-1).content")
            assert "−8 1/11 ÷ 9/11" in first_prompt and r"\frac" in first_prompt
            page.evaluate("MathTutor.sendQuestion('同一题再问一点')")
            assert len(page.evaluate("tutorRequests[1]")) == 3
            page.evaluate(r"""() => {
                window.tutorContext = {levelTitle:'错题特训', question:{promptHtml:'计算：7/8 ÷ 1/4 = ?', type:'entry', hint:'先取倒数 4/1'}};
                MathTutor.open('现在这题怎么算？');
            }""")
            messages = page.evaluate("tutorRequests[2]")
            assert len(messages) == 1
            assert "7/8 ÷ 1/4" in messages[0]["content"] and "89" not in messages[0]["content"]
            page.evaluate("tutorEmit({d: '上一题迟到的回复'}, true, 1)")
            assert page.locator(".tutor-stream-body").count() == 1
            page.evaluate(r"""tutorEmit({d:'结果是 \\frac{7}{2}。'}, true)""")
            expect(page.locator(".tutor-stream-body math mfrac")).to_have_count(1)
            expect(page.locator("#tutor-messages")).not_to_contain_text("上一题迟到的回复")
            expect(page.locator("#btn-tutor-send")).to_be_enabled()
            page.evaluate("window.tutorOffline = true; MathTutor.sendQuestion('离线再问')")
            expect(page.locator(".tutor-stream-body").last.locator(".m-frac")).to_have_count(3)
            page.close()
        browser.close()
    server.shutdown()
print("Tutor regressions passed at 320 px and 390 px.")
