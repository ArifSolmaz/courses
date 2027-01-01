"""Chromium smoke/regression tests: pages, controls, links and screenshots."""
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from collections import Counter
import re
import json
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
COURSE = ROOT / "spring/phy102"
OUT = COURSE / "qa-results/browser"
OUT.mkdir(parents=True, exist_ok=True)
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/spring/phy102/"
current = ["index.html", "syllabus.html", "print.html", "sims/index.html",
           "supplementary/index.html", "exam-prep/index.html",
           "exam-prep/midterm.html", "exam-prep/final.html"] + [f"week-{i:02d}/index.html" for i in range(1,15)]
legacy = [f"w{i}/index.html" for i in range(1,15)]
pages = current + legacy
sims = sorted(p for p in (COURSE / "sims").glob("*.html") if p.name != "index.html")
assert len(sims) == 33, f"Expected 33 simulators, found {len(sims)}"
pages += ["sims/" + p.name for p in sims]
issues = []
records = []

def fail(page, viewport, kind, detail):
    issues.append(dict(page=page, viewport=viewport, kind=kind, detail=str(detail)))

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in [(390,844),(768,1024),(1440,900),(1920,1080)]:
        context = browser.new_context(viewport={"width":width,"height":height},
                                      reduced_motion="reduce", device_scale_factor=1)
        for rel in pages:
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.on("console", lambda msg: errors.append("console: "+msg.text) if msg.type=="error" else None)
            page.on("response", lambda res: errors.append(f"HTTP {res.status}: {res.url}") if res.status>=400 and res.url.startswith(base) else None)
            try:
                page.goto(urljoin(base,rel), wait_until="load", timeout=60000)
                page.wait_for_timeout(400)
                metrics=page.evaluate("""() => ({
                    width: document.documentElement.clientWidth,
                    scroll: document.documentElement.scrollWidth,
                    ids: [...document.querySelectorAll('[id]')].map(e=>e.id),
                    figures: document.querySelectorAll('.worked-example figure svg[role="img"]').length,
                    figureCounts: [...document.querySelectorAll('.worked-example')].map(e=>e.querySelectorAll('figure svg[role="img"]').length),
                    katexErrors: document.querySelectorAll('.katex-error').length,
                    katexCount: document.querySelectorAll('.katex').length,
                    expectsMath: !!document.querySelector('script[src*="auto-render"]') && document.body.innerText.includes("$"),
                    links: [...document.querySelectorAll('a[href], script[src], iframe[src], link[href], img[src]')].map(e=>e.getAttribute('href')||e.getAttribute('src')).filter(Boolean),
                    canvases: document.querySelectorAll('canvas').length
                })""")
                if metrics["scroll"] > metrics["width"]+4:
                    fail(rel,width,"horizontal overflow",metrics["scroll"]-metrics["width"])
                dup=[k for k,v in Counter(metrics["ids"]).items() if v>1]
                if dup: fail(rel,width,"duplicate IDs",dup)
                if metrics["katexErrors"]: fail(rel,width,"KaTeX error count",metrics["katexErrors"])
                if rel.startswith("week-") and any(x!=1 for x in metrics["figureCounts"]):
                    fail(rel,width,"canonical worked example missing/duplicate diagram",metrics["figureCounts"])
                if rel in current and metrics["expectsMath"] and not metrics["katexCount"]:
                    fail(rel,width,"math not rendered","KaTeX produced zero elements")
                if re.fullmatch(r"w\d+/index.html",rel) and metrics["figureCounts"] != [1,1,1]:
                    fail(rel,width,"worked example figure count",metrics["figureCounts"])
                if width==1440:
                    for href in metrics["links"]:
                        target=urlsplit(urljoin(page.url,href))
                        if target.netloc!=urlsplit(base).netloc: continue
                        target_path=ROOT / unquote(target.path).lstrip("/")
                        if target_path.is_dir(): target_path=target_path/"index.html"
                        if not target_path.exists(): fail(rel,width,"broken local link",href)
                        if target.path==urlsplit(page.url).path and target.fragment and unquote(target.fragment) not in metrics["ids"]:
                            fail(rel,width,"missing anchor",href)
                # Screenshots of the initial state, before altering controls.
                page.screenshot(path=str(OUT/f"{width}-{rel.replace('/','-')}.png"), full_page=False, timeout=30000)
                # Exercise controls at desktop width, where all panels can be inspected.
                if width==1440 and rel not in ("index.html","sims/index.html"):
                    sliders=page.locator("input[type=range]")
                    for i in range(sliders.count()):
                        sl=sliders.nth(i)
                        if not sl.is_visible(): continue
                        sl.evaluate("""el => {
                            const original=el.value;
                            for(const value of [el.min,el.max,original]){
                                el.value=value;
                                el.dispatchEvent(new Event('input',{bubbles:true}));
                                el.dispatchEvent(new Event('change',{bubbles:true}));
                            }
                        }""")
                    tabs=page.locator('button[role=tab]')
                    for i in range(tabs.count()):
                        tab=tabs.nth(i)
                        if tab.is_visible():
                            tab.click(timeout=3000)
                    controls=page.locator('button[role=tab][data-tab=controls]')
                    if controls.count(): controls.first.click()
                    verify=page.locator('#btnVerify')
                    if verify.count() and verify.is_visible(): verify.click()
                    for selector in ['#btnRand','#btnReset']:
                        button=page.locator(selector)
                        if button.count() and button.is_visible(): button.click()
                    page.wait_for_timeout(150)
                if width==1440 and rel in current:
                    theme=page.locator("[data-theme-toggle]").first
                    if theme.count() and theme.is_visible():
                        theme.click()
                        if page.locator("html").get_attribute("data-theme")!="dark":
                            fail(rel,width,"theme toggle","dark theme not applied")
                        theme.click()
                    if rel.startswith("week-"):
                        examples=page.locator(".worked-example")
                        for i in range(examples.count()):
                            examples.nth(i).screenshot(path=str(OUT/f"example-{rel.split('/')[0]}-{i+1}.png"),timeout=30000)
                    if rel in ("exam-prep/midterm.html", "week-08/index.html"):
                        cases = [
                            (7,"59.4 A",False), (7,"59.4/1000",False), (7,"0.0594 A",True),
                            (1,"2×10³",True), (1,"2,000",False), (7,"59,4 mA",True)
                        ] if rel.startswith("exam") else [(5,"−1/τ",True),(5,"-1 / (R*C)",True),(5,"+1/RC",False)]
                        for idx, entry, correct in cases:
                            item = page.locator(".sc-item").nth(idx)
                            item.locator("input.sc-input").fill(entry)
                            item.locator(".sc-check-btn").click()
                            if item.evaluate("el => el.classList.contains('is-correct')") != correct:
                                fail(rel,width,"grading",entry)
                    if rel=="week-08/index.html":
                        page.locator("#sec-meters").screenshot(path=str(OUT/"meters-desktop.png"),timeout=30000)
                    if rel=="print.html":
                        page.emulate_media(media="print")
                        packet=page.pdf(path=str(OUT/"current-print-packet.pdf"),format="A4",print_background=True)
                        if not packet.startswith(b"%PDF") or len(packet)<10000:
                            fail(rel,width,"print packet","PDF empty or invalid")
                        page.emulate_media(media="screen")
                if width==390 and rel=="week-08/index.html":
                    page.locator("#sec-meters").screenshot(path=str(OUT/"meters-mobile.png"),timeout=30000)
                if rel.startswith("sims/") and rel!="sims/index.html" and metrics["canvases"]==0:
                    fail(rel,width,"missing canvas","No canvas found")
                records.append(dict(page=rel,viewport=width,**{k:metrics[k] for k in ('width','scroll','figures','canvases')}))
            except Exception as exc:
                fail(rel,width,"test exception",repr(exc))
            finally:
                for e in sorted(set(errors)): fail(rel,width,"browser error",e)
                page.close()
        context.close()
    browser.close()
server.shutdown()
report=dict(pages=len(pages),visits=len(records),failures=issues,records=records)
(OUT/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
for issue in issues: print(json.dumps(issue))
print(f"Completed {len(records)} of {len(pages)*4} page visits; {len(issues)} issues")
if issues: raise SystemExit(1)
