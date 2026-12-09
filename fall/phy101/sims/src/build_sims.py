#!/usr/bin/env python3
"""Build the self-contained simulation pages.

Each sims/src/<name>.src.html contains the marker <!--KATEX--> in its <head>.
The marker is replaced by KaTeX's CSS (fonts inlined as base64 woff2) and
KaTeX's JS, so the output sims/<name>.html needs no internet connection.

    python3 fall/phy101/sims/src/build_sims.py
"""
import base64, pathlib, re

HERE = pathlib.Path(__file__).resolve().parent
KX = HERE / "katex"


def katex_block() -> str:
    css = (KX / "katex.min.css").read_text()

    def font(m):
        name = m.group(1)
        data = base64.b64encode((KX / "fonts" / f"{name}.woff2").read_bytes()).decode()
        return f'src:url(data:font/woff2;base64,{data}) format("woff2")'

    css = re.sub(r'src:url\(fonts/([A-Za-z0-9_-]+)\.woff2\) format\("woff2"\)[^;}]*', font, css)
    assert "url(fonts/" not in css, "an external font reference is left"
    js = (KX / "katex.min.js").read_text()
    assert "</script" not in js
    return f"<style>{css}</style>\n<script>{js}</script>"


def main():
    block = katex_block()
    for src in sorted(HERE.glob("*.src.html")):
        html = src.read_text()
        assert html.count("<!--KATEX-->") == 1, src
        out = HERE.parent / src.name.replace(".src.html", ".html")
        out.write_text(html.replace("<!--KATEX-->", block))
        print(f"{out.relative_to(HERE.parent.parent)}  {out.stat().st_size/1024:.0f} KB")


if __name__ == "__main__":
    main()
