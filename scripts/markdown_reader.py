#!/usr/bin/env python3
"""Small, safe Markdown-to-HTML renderer for the generated reader pages.

This is deliberately a subset renderer: headings, paragraphs, lists,
blockquotes, tables, code fences and inline emphasis/links/images. Raw HTML
in a source document is escaped, never passed through, so a reader page can
never inject markup the pack did not intend. It exists so humans get a
readable page while agents keep using the raw .md files.
"""
from __future__ import annotations

import html
import re

_SAFE_SCHEMES = ("https:", "http:", "mailto:")


def safe_url(url: str) -> bool:
    """Allowlist for link/image targets in reader pages.

    Only https/http/mailto, in-page anchors and relative paths may become
    clickable. javascript:, data:, vbscript:, any other scheme and
    protocol-relative //host targets render as plain text, so a future
    contributed document cannot smuggle a clickable XSS into read/.
    """
    candidate = re.sub(r"[\x00-\x20]", "", url).lower()
    if candidate.startswith(_SAFE_SCHEMES) or candidate.startswith("#"):
        return True
    if candidate.startswith("//"):
        return False
    return not re.match(r"^[a-z][a-z0-9+.-]*:", candidate)


def _inline(text: str, resolve) -> str:
    code_spans = []

    def stash(match):
        code_spans.append("<code>" + html.escape(match.group(1)) + "</code>")
        return "\x00%d\x00" % (len(code_spans) - 1)

    text = re.sub(r"`([^`]+)`", stash, text)
    text = html.escape(text)

    def image(match):
        alt, src = match.group(1), match.group(2)
        if not safe_url(src):
            return alt
        return '<img src="%s" alt="%s">' % (html.escape(resolve(src), quote=True), alt)

    def link(match):
        label, href = match.group(1), match.group(2)
        if not safe_url(href):
            return label
        return '<a href="%s">%s</a>' % (html.escape(resolve(href), quote=True), label)

    text = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)", image, text)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)", link, text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\w)\*([^*\n]+)\*(?!\w)", r"<em>\1</em>", text)
    text = re.sub(r"~~([^~]+)~~", r"<del>\1</del>", text)
    for i, span in enumerate(code_spans):
        text = text.replace("\x00%d\x00" % i, span)
    return text


def _slug(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "section"


def render_markdown(source: str, resolve) -> str:
    lines = source.splitlines()
    # YAML frontmatter is metadata for hosts, not prose for humans.
    if lines and lines[0].strip() == "---":
        for i in range(1, len(lines)):
            if lines[i].strip() == "---":
                lines = lines[i + 1:]
                break

    out = []
    paragraph = []
    list_stack = []  # (indent, tag)
    in_code = False
    code_lines = []
    code_lang = ""
    table_rows = []

    def flush_paragraph():
        if paragraph:
            out.append("<p>" + _inline(" ".join(paragraph), resolve) + "</p>")
            del paragraph[:]

    def close_lists(to_indent=-1):
        while list_stack and list_stack[-1][0] > to_indent:
            out.append("</li></%s>" % list_stack.pop()[1])

    def flush_table():
        if not table_rows:
            return
        header, body = table_rows[0], table_rows[1:]
        out.append("<div class=\"table-wrap\"><table><thead><tr>")
        out.extend("<th scope=\"col\">%s</th>" % _inline(c, resolve) for c in header)
        out.append("</tr></thead><tbody>")
        for row in body:
            out.append("<tr>" + "".join(
                "<td>%s</td>" % _inline(c, resolve) for c in row) + "</tr>")
        out.append("</tbody></table></div>")
        del table_rows[:]

    for raw in lines:
        line = raw.rstrip()
        stripped = line.strip()

        if in_code:
            if stripped.startswith("```"):
                out.append('<pre><code class="language-%s">%s</code></pre>'
                           % (html.escape(code_lang, quote=True),
                              html.escape("\n".join(code_lines))))
                in_code, code_lines = False, []
            else:
                code_lines.append(raw)
            continue
        if stripped.startswith("```"):
            flush_paragraph(); close_lists(); flush_table()
            in_code, code_lang = True, stripped[3:].strip()
            continue

        # A lone raw <img> (the README logo/social card) is rendered as an
        # image with a resolved src; every other raw tag stays escaped text.
        # A declared numeric size (the README logo's width="72") is kept, so
        # a logo stays logo-sized instead of filling the reader column;
        # percentage widths are dropped (CSS max-width already caps them).
        img = re.fullmatch(r'(?:<p>)?<img src="([^"]+)" alt="([^"]*)"([^>]*)>(?:</p>)?', stripped)
        if img:
            flush_paragraph(); close_lists(); flush_table()
            if safe_url(img.group(1)):
                size = ""
                for attr in ("width", "height"):
                    declared = re.search(r'\b%s="(\d{1,4})"' % attr, img.group(3))
                    if declared and int(declared.group(1)) <= 1024:
                        size += ' %s="%s"' % (attr, declared.group(1))
                out.append('<p><img src="%s" alt="%s"%s></p>'
                           % (html.escape(resolve(img.group(1)), quote=True),
                              html.escape(img.group(2), quote=True), size))
            else:
                out.append("<p>%s</p>" % html.escape(img.group(2)))
            continue
        if stripped in ("<p>", "</p>") or re.fullmatch(r'</?a( href="[^"]*")?>', stripped):
            continue

        if not stripped:
            flush_paragraph(); close_lists(); flush_table()
            continue

        heading = re.match(r"^(#{1,6})\s+(.*)$", stripped)
        if heading:
            flush_paragraph(); close_lists(); flush_table()
            level = len(heading.group(1))
            text = heading.group(2).strip()
            out.append('<h%d id="%s">%s</h%d>'
                       % (level, _slug(re.sub(r"[`*_]", "", text)),
                          _inline(text, resolve), level))
            continue

        if re.fullmatch(r"(-{3,}|\*{3,}|_{3,})", stripped):
            flush_paragraph(); close_lists(); flush_table()
            out.append("<hr>")
            continue

        if stripped.startswith("|") and stripped.endswith("|"):
            cells = [c.strip() for c in stripped.strip("|").split("|")]
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
                continue  # separator row
            flush_paragraph(); close_lists()
            table_rows.append(cells)
            continue
        flush_table()

        if stripped.startswith(">"):
            flush_paragraph(); close_lists()
            out.append("<blockquote><p>%s</p></blockquote>"
                       % _inline(stripped.lstrip("> ").strip(), resolve))
            continue

        item = re.match(r"^(\s*)(?:[-*+]|(\d+)[.)])\s+(.*)$", line)
        if item:
            flush_paragraph()
            indent = len(item.group(1).expandtabs(2))
            tag = "ol" if item.group(2) else "ul"
            text = item.group(3)
            text = re.sub(r"^\[([ xX])\]\s+", r"[\1] ", text)
            if not list_stack or indent > list_stack[-1][0]:
                list_stack.append((indent, tag))
                out.append("<%s><li>%s" % (tag, _inline(text, resolve)))
            elif indent < list_stack[-1][0]:
                close_lists(indent)
                out.append("</li><li>" + _inline(text, resolve))
            else:
                out.append("</li><li>" + _inline(text, resolve))
            continue

        if list_stack and (line.startswith("  ") or line.startswith("\t")):
            out.append(" " + _inline(stripped, resolve))
            continue
        close_lists()
        paragraph.append(stripped)

    if in_code:
        out.append("<pre><code>%s</code></pre>" % html.escape("\n".join(code_lines)))
    flush_paragraph(); close_lists(); flush_table()
    return "\n".join(out)
