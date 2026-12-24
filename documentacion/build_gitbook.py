#!/usr/bin/env python3
"""Build a static GitBook-style site from SUMMARY.md files. No gitbook.com account."""

from __future__ import annotations

import html
import re
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent
LINK_RE = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")
SUMMARY_ITEM = re.compile(r"^\*\s+\[([^\]]+)\]\(([^)]+)\)\s*$")
HEADING = re.compile(r"^##\s+(.+)$")


def parse_summary(path: Path) -> list[tuple[str, str, str]]:
    items: list[tuple[str, str, str]] = []
    group = ""
    for raw in path.read_text(encoding="utf-8").splitlines():
        heading = HEADING.match(raw)
        if heading:
            group = heading.group(1).strip()
            continue
        item = SUMMARY_ITEM.match(raw)
        if item:
            items.append((group, item.group(1), item.group(2)))
    return items


def md_to_html_href(href: str) -> str:
    if href.startswith(("http://", "https://", "mailto:", "#")):
        return href
    if href.endswith(".md"):
        return href[:-3] + ".html"
    if href.endswith("/"):
        return href
    return href


def render_markdown(text: str) -> str:
    def repl(match: re.Match[str]) -> str:
        label, href = match.group(1), match.group(2)
        return f"[{label}]({md_to_html_href(href)})"

    converted = LINK_RE.sub(repl, text)
    return markdown.markdown(
        converted,
        extensions=["tables", "fenced_code", "sane_lists"],
        output_format="html",
    )


def page_shell(
    *,
    lang: str,
    title: str,
    css_href: str,
    js_href: str,
    sidebar_html: str,
    body_html: str,
    pager_html: str,
) -> str:
    return f"""<!DOCTYPE html>
<html lang="{html.escape(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)} · Fractional</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{html.escape(css_href)}">
</head>
<body>
  <button class="menu-btn" type="button">Menú</button>
  <div class="book">
    <aside class="sidebar">
      {sidebar_html}
    </aside>
    <article class="content">
      {body_html}
      {pager_html}
    </article>
  </div>
  <script src="{html.escape(js_href)}"></script>
</body>
</html>
"""


def language_sidebar(lang: str, current: str) -> str:
    items = parse_summary(ROOT / lang / "SUMMARY.md")
    other = "en" if lang == "es" else "es"
    other_label = "English" if lang == "es" else "Castellano"
    home_label = "Documentación" if lang == "es" else "Documentation"
    links = [
        f'<h1>{html.escape(home_label)}</h1>',
        '<p class="langs">'
        f'<a href="../index.html">{"Índice" if lang == "es" else "Index"}</a> · '
        f'<a href="../{other}/README.html">{other_label}</a> · '
        f'<a href="../../index.html">{"Sitio" if lang == "es" else "Site"}</a>'
        "</p>",
        "<nav>",
    ]
    for _group, label, href in items:
        target = md_to_html_href(href)
        current_attr = ' aria-current="page"' if Path(target).name == current else ""
        links.append(
            f'<a href="{html.escape(target)}"{current_attr}>{html.escape(label)}</a>'
        )
    links.append("</nav>")
    return "\n      ".join(links)


def language_pages(lang: str) -> list[tuple[str, str]]:
    pages = []
    for _group, label, href in parse_summary(ROOT / lang / "SUMMARY.md"):
        if href.startswith("../") or not href.endswith(".md"):
            continue
        pages.append((label, href))
    return pages


def build_language(lang: str) -> None:
    pages = language_pages(lang)
    for index, (_label, href) in enumerate(pages):
        source = ROOT / lang / href
        current = Path(href).with_suffix(".html").name
        body = render_markdown(source.read_text(encoding="utf-8"))
        prev_html = next_html = "<span></span>"
        if index > 0:
            prev_href = Path(pages[index - 1][1]).with_suffix(".html").name
            prev_html = f'<a href="{prev_href}">← {html.escape(pages[index - 1][0])}</a>'
        if index < len(pages) - 1:
            next_href = Path(pages[index + 1][1]).with_suffix(".html").name
            next_html = f'<a href="{next_href}">{html.escape(pages[index + 1][0])} →</a>'
        title_match = re.search(r"^#\s+(.+)$", source.read_text(encoding="utf-8"), re.M)
        title = title_match.group(1).strip() if title_match else current
        output = page_shell(
            lang=lang,
            title=title,
            css_href="../assets/gitbook.css",
            js_href="../assets/gitbook.js",
            sidebar_html=language_sidebar(lang, current),
            body_html=body,
            pager_html=f'<div class="pager">{prev_html}{next_html}</div>',
        )
        (ROOT / lang / current).write_text(output, encoding="utf-8")


def root_sidebar() -> str:
    langs = parse_summary(ROOT / "LANGS.md")
    summary = parse_summary(ROOT / "SUMMARY.md")
    sidebar = [
        "<h1>GitBook</h1>",
        '<p class="langs"><a href="../index.html">Sitio / Site</a></p>',
        '<div class="group">Idiomas · Languages</div>',
        "<nav>",
    ]
    for _group, label, href in langs:
        target = href.rstrip("/") + "/README.html"
        sidebar.append(f'<a href="{html.escape(target)}">{html.escape(label)}</a>')
    sidebar.append("</nav>")
    current_group = None
    nav_bits: list[str] = []
    for group, label, href in summary:
        if group != current_group:
            if nav_bits:
                sidebar.append("<nav>" + "".join(nav_bits) + "</nav>")
                nav_bits = []
            current_group = group
            if group:
                sidebar.append(f'<div class="group">{html.escape(group)}</div>')
        nav_bits.append(
            f'<a href="{html.escape(md_to_html_href(href))}">{html.escape(label)}</a>'
        )
    if nav_bits:
        sidebar.append("<nav>" + "".join(nav_bits) + "</nav>")
    return "\n      ".join(sidebar)


def build_index() -> None:
    body = render_markdown((ROOT / "README.md").read_text(encoding="utf-8"))
    output = page_shell(
        lang="es",
        title="Documentación",
        css_href="assets/gitbook.css",
        js_href="assets/gitbook.js",
        sidebar_html=root_sidebar(),
        body_html=body,
        pager_html="",
    )
    (ROOT / "index.html").write_text(output, encoding="utf-8")
    (ROOT / "README.html").write_text(output, encoding="utf-8")


def write_redirect(path: Path, target: str, title: str, lang: str) -> None:
    path.write_text(
        f"""<!DOCTYPE html>
<html lang="{html.escape(lang)}">
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="0; url={html.escape(target)}">
  <link rel="canonical" href="{html.escape(target)}">
  <title>{html.escape(title)} · Fractional</title>
</head>
<body>
  <p><a href="{html.escape(target)}">{html.escape(title)}</a></p>
</body>
</html>
""",
        encoding="utf-8",
    )


def main() -> None:
    build_language("es")
    build_language("en")
    build_index()
    write_redirect(
        ROOT / "es" / "escenario-psav-categoria-4.html",
        "psav-categoria-4.html",
        "Categoría 4 PSAV",
        "es",
    )
    write_redirect(
        ROOT / "en" / "hypothetical-psav-category-4.html",
        "psav-category-4.html",
        "PSAV category 4",
        "en",
    )


if __name__ == "__main__":
    main()
