#!/usr/bin/env python3
"""Build index.html from the files in src/.

The lab is one self-contained web page, so it works on GitHub Pages, from a
download or from a USB stick. Edit the files in src/, then run:

    python3 build.py
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
CSS = ("guide.css", "xbase.css", "xstyles.css")
JS = ("app.js", "xexplain.js", "xhb.js", "xtrb.js", "xcases.js", "xcases2.js", "xwalks.js", "xlab.js",
      "xvideos.js", "xhandbook.js", "xtrouble.js", "boot.js")


def main() -> None:
    css = "\n".join((SRC / name).read_text(encoding="utf-8").strip() for name in CSS)
    js = "\n".join((SRC / name).read_text(encoding="utf-8").strip() for name in JS)
    if "</script" in js.lower():
        raise SystemExit("A source file contains </script, which would end the page script early.")
    page = (SRC / "shell.html").read_text(encoding="utf-8").replace("{{CSS}}", css).replace("{{JS}}", js)
    for bad in ("\u2014", "\u2013"):
        if bad in page:
            raise SystemExit("The page contains a long dash; use a colon or comma instead.")
    (ROOT / "index.html").write_text(page, encoding="utf-8")
    print(f"index.html written: {len(page.encode()) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
