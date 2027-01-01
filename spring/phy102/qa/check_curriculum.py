"""Static curriculum regression and numerical tests for the new lesson notebooks.
Run from any directory: python spring/phy102/qa/check_curriculum.py
Dependencies: numpy, matplotlib (for execution of the new calculation cells).
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import ast
import json
import os
import re
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
os.environ.setdefault("MPLBACKEND", "Agg")

class Page(HTMLParser):
    def __init__(self,p):
        super().__init__(convert_charrefs=True)
        self.ids=[]; self.links=[]
        self.feed(p.read_text(encoding="utf-8"))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if "id" in a:self.ids.append(a["id"])
        self.links.extend(a[k] for k in ("href","src") if a.get(k))

titles = ["Electric Charge and Coulomb", "Electric Field", "Gauss", "Electric Potential",
          "Capacitance and Dielectrics", "Electric Current and Resistance",
          "Electromotive Force and Electrical Power", "Direct Current Circuits",
          "Magnetic Field and Magnetic Forces", "Sources of Magnetic Field",
          "Electromagnetic Induction", "Inductance and Inductors",
          "Alternating Current Circuits", "Maxwell"]
pages = [ROOT/"index.html", ROOT/"syllabus.html",ROOT/"print.html",
         ROOT/"sims/index.html", ROOT/"supplementary/index.html",
         *(ROOT/"exam-prep"/f"{x}.html" for x in ("index","midterm","final")),
         *(ROOT/f"week-{n:02}/index.html" for n in range(1,15))]
for n,title in enumerate(titles,1):
    p=ROOT/f"week-{n:02}/index.html"
    assert title in p.read_text(), p
    assert f"Teaching_Week_{n:02}.ipynb" in p.read_text(), p
    assert (ROOT/f"w{n}/index.html").is_file()
    assert (ROOT/f"notebooks/Week_{n:02}.ipynb").is_file()
    for master in ("index.html","syllabus.html","print.html"):
        assert f"week-{n:02}/" in (ROOT/master).read_text(),master
    nb=json.loads((ROOT/f"notebooks/Teaching_Week_{n:02}.ipynb").read_text())
    assert nb["nbformat"]==4 and nb["cells"]
    for c in nb["cells"]:
        if c["cell_type"]=="code":
            # Existing Colab notebooks may include IPython magics; validate using
            # the IPython transformer where available.
            src="".join(c["source"])
            try:
                from IPython.core.inputtransformer2 import TransformerManager
                src=TransformerManager().transform_cell(src)
            except ImportError:
                # The static check can parse ordinary code plus the one inline backend directive.
                # Full execution remains mandatory in check_notebooks.py.
                src=re.sub(r"(?m)^%matplotlib inline[ \t]*$", "", src)
            ast.parse(src)
    if n in (1,2,6,7,8,12,13):
        exec("".join(nb["cells"][3]["source"]),{})
        print(f"PASS Week {n:02} calculation")
for p in pages:
    page=Page(p)
    assert not [i for i,c in Counter(page.ids).items() if c>1],p
    for link in page.links:
        u=urlsplit(link)
        if u.scheme or u.netloc:
            if "Teaching_Week_" in link:
                assert (ROOT/"notebooks"/link.rsplit("/",1)[-1]).is_file(),link
            continue
        dest=(p.parent/unquote(u.path)).resolve() if u.path else p
        if not dest.is_relative_to(ROOT):continue
        if dest.is_dir():dest=dest/"index.html"
        assert dest.exists(),(p,link)
        if u.fragment and dest.suffix==".html":
            assert unquote(u.fragment) in Page(dest).ids,(p,link)
assert len(list((ROOT/"sims").glob("*.html")))==34
assert "sec-meters" in (ROOT/"week-08/index.html").read_text()
print(f"PASS {len(pages)} page checks; 14 notebook syntax checks; 7 new calculations; 33 original simulations retained.")

# Official assessment weights; archive pages must identify outdated grading.
weights = [('Midterm Exam', 30), ('Quiz', 10), ('Lab', 10), ('Lab Report', 10), ('Final Exam', 40)]
assert sum(w for _, w in weights) == 100
for name in ('index.html', 'syllabus.html'):
    src = (ROOT / name).read_text()
    assert re.findall(r'<td><strong>([^<]+)</strong></td>\s*<td class="num"><strong>(\d+)%</strong></td>', src) == [(n,str(w)) for n,w in weights], name
for name in ('print.html', 'exam-prep/index.html'):
    src = (ROOT / name).read_text()
    for label, weight in weights:
        label = label.replace(' Exam','')
        assert re.search(rf'<span class="chip[^"]*">{label}[^<]*\b{weight}%',src), (name,label)
for name,weight in [('midterm',30),('final',40)]:
    assert f'{weight}% of Course Grade' in (ROOT / 'exam-prep' / f'{name}.html').read_text()
for name in ('legacy-print.html','exam-prep/legacy-midterm.html','exam-prep/legacy-final.html','exam-prep/legacy-formulas.html','web/PHY102_Syllabus.html','web/PHY102_Course_Dashboard.html'):
    assert 'Midterm 30%, Quiz 10%, Lab 10%, Lab Report 10%, Final 40%' in (ROOT / name).read_text(), name
# Current navigation contains only required curriculum; historical files remain intact.
for p in pages:
    if p == ROOT / "supplementary/index.html":
        continue
    src = p.read_text()
    assert not re.search(r'href="[^"]*(?:supplementary/|legacy-|web/PHY102_(?:Syllabus|Course_Dashboard)|\.\./w[0-9]+/)',src), p
    assert 'older-heading' not in src, p
assert len(re.findall(r'class="project-card"', (ROOT / "sims/index.html").read_text())) == 27
assert 'Optional Project Practice' not in (ROOT / "syllabus.html").read_text()
print('PASS official assessment weights and archival notices.')

# The current catalogue, embedded labs and student-facing badges must agree.
catalogue = (ROOT/"sims/index.html").read_text()
pairs = re.findall(r'class="project-num">Sim \d+ · Week (\d+)</span>.*?class="btn btn-sm project-link" href="([^"]+)"', catalogue, re.S)
assert len(set(f for _, f in pairs)) == 27
for w, filename in pairs:
    badge = "W6–7" if filename == "sensor-voltage-divider.html" else f"W{int(w)}"
    assert f'class="wk">{badge}<' in (ROOT/"sims"/filename).read_text(), filename
    assert f'src="../sims/{filename}"' in (ROOT/f"week-{w}/index.html").read_text(), filename
for n in range(1,15):
    lesson = (ROOT/f"week-{n:02d}/index.html").read_text()
    assert all(int(x) == n for x in re.findall(r"Figure (\d+)\.\d+",lesson)), n
    assert lesson.count("data-answer=") >= 6 and "data-physics" in lesson, n
    for level in ("basic","standard","challenge"):
        assert lesson.count(f'data-level="{level}"') >= 3, (n,level)
    nb = json.loads((ROOT/f"notebooks/Teaching_Week_{n:02d}.ipynb").read_text())
    assert "notebooks/Week_" not in str(nb) and len(nb["cells"]) >= 20, n
    if n in (1,2,6,7,12,13):
        env = {}
        for cell in nb["cells"]:
            if cell["cell_type"] == "code":
                exec("".join(cell["source"]),env)
        env["plt"].close("all")
for name, problems, questions in (("midterm",10,12),("final",11,13)):
    page = (ROOT/f"exam-prep/{name}.html").read_text()
    assert page.count("data-level=") == problems and page.count("data-answer=") == questions
    assert f"{problems} worked exam problems" in page and f"{questions} Questions" in page
    assert 'data-level="challenge"' in page and "data-physics" in page
print("PASS current lab badges, embeds, figure references, notebook investigations, exercise levels and mock counts")

for n in range(1,15):
    cells=json.loads((ROOT/f"notebooks/Teaching_Week_{n:02d}.ipynb").read_text())["cells"]
    content="\n".join("".join(c["source"]) for c in cells)
    assert all(int(w)==n for w in re.findall(r"Week (\d+) setup complete", content)), n
    assert all(int(w)==n+1 for w in re.findall(r"Next week \(Week (\d+)\)", content)), n
    if n==14:
        assert "Bridge to Next Week" not in content
    assert "Check your explanation" in (ROOT/f"week-{n:02d}/index.html").read_text()
assert (ROOT/"print.html").read_text().count("Check your explanation")==14
print("PASS teaching sequence, final investigation and print concept checks")
