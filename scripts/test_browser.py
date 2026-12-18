#!/usr/bin/env python3
"""Render index.html in a real WebKit engine and assert on the live DOM.

This closes the gap `check_site.py` cannot: layout, computed styles, the
no-JavaScript path, keyboard focus and responsive breakpoints need an actual
engine. WebKitGTK is used because it is installable here; a Chromium harness
would be preferable but the binary is not obtainable in this environment.

Requires: python3-gi, gir1.2-webkit2-4.1, libwebkit2gtk-4.1-0, xvfb.
Run: xvfb-run -a python3 scripts/test_browser.py
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

# Imported in the parent process too: the CLI-parity check drives its own
# WebKit view rather than shelling out to the subprocess harness.
import gi
gi.require_version("WebKit2", "4.1")
gi.require_version("Gtk", "3.0")
from gi.repository import GLib, Gtk, WebKit2  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"
CATALOG = ROOT / "agent-pack" / "catalog" / "skills.json"

results: list = []


def record(name: str, ok: bool, detail: str = "") -> None:
    results.append((name, ok, detail))


def _parse_color(value: str):
    """Parse '#rgb', '#rrggbb' or 'rgb(r, g, b)' into an (r, g, b) tuple."""
    value = (value or "").strip()
    if value.startswith("#"):
        h = value[1:]
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        if len(h) >= 6:
            return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
        return None
    m = re.search(r"(\d+)\s*,\s*(\d+)\s*,\s*(\d+)", value)
    return tuple(int(g) for g in m.groups()) if m else None


def _contrast(fg, bg) -> float:
    a, b = _parse_color(fg), _parse_color(bg)
    if not a or not b:
        return 0.0
    def lum(c):
        f = lambda x: (x / 255) / 12.92 if x / 255 <= 0.03928 else (((x / 255) + .055) / 1.055) ** 2.4
        return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2])
    la, lb = lum(a), lum(b)
    return round((max(la, lb) + .05) / (min(la, lb) + .05), 2)


def render(url: str, width: int, height: int, script: str, timeout_ms: int = 8000,
           delay_ms: int = 600, retries: int = 1) -> dict:
    """Render the page and run `script`, retrying once on a harness timeout.

    WebKitGTK in this container occasionally times out while a subprocess starts
    under memory pressure. A retry separates that transient failure from a real
    regression; a genuine defect fails both times.
    """
    outcome = _render_once(url, width, height, script, timeout_ms, delay_ms)
    for _ in range(retries):
        if outcome.get("error") != "timeout":
            break
        outcome = _render_once(url, width, height, script, timeout_ms, delay_ms)
    return outcome


def _render_once(url: str, width: int, height: int, script: str, timeout_ms: int = 8000,
                 delay_ms: int = 600) -> dict:
    """Load `url`, run `script` in the page, return its JSON result."""
    out_path = Path(tempfile.mkstemp(suffix=".json")[1])
    harness = Path(tempfile.mkstemp(suffix=".py")[1])
    harness.write_text(_HARNESS % {
        "url": json.dumps(url),
        "width": width,
        "height": height,
        "script": json.dumps(script),
        "timeout": timeout_ms,
        "delay": delay_ms,
        "out": json.dumps(str(out_path)),
    }, encoding="utf-8")

    env = dict(os.environ)
    env.setdefault("WEBKIT_DISABLE_COMPOSITING_MODE", "1")
    env.setdefault("WEBKIT_DISABLE_DMABUF_RENDERER", "1")

    proc = subprocess.run(
        [sys.executable, str(harness)],
        capture_output=True, text=True, timeout=90, env=env,
    )
    harness.unlink(missing_ok=True)
    try:
        data = json.loads(out_path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        data = {"error": f"no result; stderr={proc.stderr[-600:]}"}
    if "error" in data:
        # Surface the engine's own failure text. Otherwise the summary prints an
        # empty detail and the only evidence left is the exit code.
        print(f"  render error ({width}x{height}): {data['error'][:400]}", file=sys.stderr)
    out_path.unlink(missing_ok=True)
    return data


_HARNESS = '''
import gi, json, sys
gi.require_version("WebKit2", "4.1")
gi.require_version("Gtk", "3.0")
from gi.repository import Gtk, WebKit2, GLib

URL = %(url)s
WIDTH = %(width)d
HEIGHT = %(height)d
SCRIPT = %(script)s
TIMEOUT = %(timeout)d
DELAY = %(delay)d
OUT = %(out)s

result = {"done": False}

def finish(payload):
    with open(OUT, "w") as fh:
        json.dump(payload, fh)
    Gtk.main_quit()

view = WebKit2.WebView()
win = Gtk.Window()
win.set_default_size(WIDTH, HEIGHT)
win.add(view)
win.show_all()

def on_load(view, event):
    if event != WebKit2.LoadEvent.FINISHED:
        return
    def done(view_ref, res, user_data=None):
        try:
            js_result = view_ref.run_javascript_finish(res)
            value = js_result.get_js_value()
            txt = value.to_string()
            if not txt or txt == "null":
                finish({"error": "probe returned no value"}); return
            parsed = json.loads(txt)
            if isinstance(parsed, str):
                parsed = json.loads(parsed)
            finish({"result": parsed})
        except Exception as exc:
            finish({"error": "eval failed: %%s" %% exc})
    # Give layout/paint a beat before measuring.
    GLib.timeout_add(DELAY, lambda: (view.run_javascript(SCRIPT, None, done, None), False)[1])

view.connect("load-changed", on_load)

def on_timeout():
    finish({"error": "timeout"})
    return False

GLib.timeout_add(TIMEOUT, on_timeout)
view.load_uri(URL)
Gtk.main()
'''


PROBE = r"""
JSON.stringify((() => {
  const cs = (el, prop) => el ? getComputedStyle(el).getPropertyValue(prop) : null;
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return {w: Math.round(r.width), h: Math.round(r.height)}; };
  const main = document.querySelector('main');
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('navToggle');
  const grid = document.getElementById('registryGrid');
  // With JS the grid is re-rendered in full; assert it is populated.
  const cards = grid ? grid.querySelectorAll('.registry-card').length : 0;
  const licenseFlags = grid ? grid.querySelectorAll('.card-license.is-unverified').length : 0;
  const canvas = document.getElementById('motion-canvas');
  const body = document.body;
  return {
    jsEnabled: document.documentElement.classList.contains('js-enabled'),
    motionReady: document.documentElement.classList.contains('motion-ready'),
    mainExists: !!main,
    mainHeight: rect(main) ? rect(main).h : 0,
    navDisplay: cs(nav, 'display'),
    navVisibleLinks: nav ? [...nav.querySelectorAll('a')].filter(a => a.getBoundingClientRect().height > 0).length : 0,
    toggleDisplay: cs(toggle, 'display'),
    toggleExpanded: toggle ? toggle.getAttribute('aria-expanded') : null,
    catalogCards: cards,
    unverifiedLicenseCards: licenseFlags,
    unverifiedText: grid ? [...grid.querySelectorAll('.card-license.is-unverified')].map(e => e.textContent.trim().slice(0, 40)) : [],
    canvasAriaHidden: canvas ? canvas.getAttribute('aria-hidden') : null,
    canvasCount: document.querySelectorAll('canvas').length,
    mutedColor: getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim(),
    bgColor: getComputedStyle(document.body).backgroundColor,
    docScrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: body.scrollWidth,
    viewportWidth: window.innerWidth,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    hiddenSections: [...document.querySelectorAll('.site-section')].filter(s => {
      const st = getComputedStyle(s);
      return parseFloat(st.opacity) < 0.9;
    }).length,
    textMuted: cs(document.documentElement, '--text-muted').trim(),
    skipLinkTop: (() => { const s = document.querySelector('.skip-link'); return s ? Math.round(s.getBoundingClientRect().top) : null; })(),
    h1Count: document.querySelectorAll('h1').length,
    levelSkips: (() => {
      const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
      let prev = 0, skips = 0;
      for (const l of hs) { if (prev && l > prev + 1) skips++; prev = l; }
      return skips;
    })(),
    tableCaption: (() => { const t = document.querySelector('table'); return t ? !!t.querySelector('caption') : null; })(),
  };
})())
"""

# With JavaScript disabled the engine never runs the inline script.
PROBE_NOJS = r"""
JSON.stringify((() => {
  const grid = document.getElementById('registryGrid');
  return {
    jsEnabled: document.documentElement.classList.contains('js-enabled'),
    catalogCards: grid ? grid.querySelectorAll('.registry-card').length : 0,
    detailsCount: grid ? grid.querySelectorAll('details').length : 0,
    firstCardTitle: grid && grid.querySelector('.card-title') ? grid.querySelector('.card-title').textContent.trim() : null,
    searchInputPresent: !!document.getElementById('skillSearch'),
  };
})())
"""

FOCUS_PROBE = r"""
JSON.stringify((() => {
  // Tab order must reach the skip link first and the nav toggle must exist.
  const focusables = [...document.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== 'hidden');
  const first = focusables[0];
  const outlineStyle = (el) => {
    if (!el) return null;
    // Simulate focus and read the computed outline.
    el.focus();
    const cs = getComputedStyle(el);
    return {style: cs.outlineStyle, width: cs.outlineWidth, color: cs.outlineColor};
  };
  return {
    focusableCount: focusables.length,
    firstTag: first ? first.tagName + '.' + (first.className || '') : null,
    firstIsSkipLink: first ? first.classList.contains('skip-link') : false,
    searchOutline: outlineStyle(document.getElementById('skillSearch')),
    toggleHasLabel: (() => { const t = document.getElementById('navToggle'); return t ? t.getAttribute('aria-label') : null; })(),
    toggleControls: (() => { const t = document.getElementById('navToggle'); return t ? t.getAttribute('aria-controls') : null; })(),
  };
})())
"""

CLICK_PROBE = r"""
JSON.stringify((() => {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('site-nav');
  const before = {display: getComputedStyle(nav).display, expanded: toggle.getAttribute('aria-expanded')};
  toggle.click();
  const after = {display: getComputedStyle(nav).display, expanded: toggle.getAttribute('aria-expanded')};
  const visibleLinks = [...nav.querySelectorAll('a')].filter(a => a.getBoundingClientRect().height > 0).length;
  // Escape closes it again.
  document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
  const escaped = {display: getComputedStyle(nav).display, expanded: toggle.getAttribute('aria-expanded')};
  return {before, after, visibleLinks, escaped};
})())
"""



CATALOG_PROBE = r"""
JSON.stringify((() => {
  const input = document.getElementById('catalogSearch');
  const status = document.getElementById('catalogStatus');
  const grid = document.getElementById('registryGrid');
  const buttons = [...document.querySelectorAll('#filterTags .tag-btn')];
  const initial = grid ? grid.querySelectorAll('.registry-card').length : 0;
  const pressed = buttons.map(b => b.getAttribute('aria-pressed'));
  const counts = buttons.map(b => b.textContent.trim());
  if (input) {
    input.value = 'motion';
    input.dispatchEvent(new Event('input', {bubbles: true}));
  }
  return {initial, pressed, counts, hasInput: !!input,
          status: status ? status.textContent.trim() : null,
          live: status ? status.getAttribute('aria-live') : null};
})())
"""

CATALOG_AFTER_PROBE = r"""
JSON.stringify((() => {
  const grid = document.getElementById('registryGrid');
  const status = document.getElementById('catalogStatus');
  const titles = grid ? [...grid.querySelectorAll('.card-title')].map(e => e.textContent.trim()) : [];
  const research = document.querySelector('#filterTags .tag-btn[data-cat="research"]');
  if (research) research.click();
  return {titles, status: status ? status.textContent.trim() : null,
          researchPressed: research ? research.getAttribute('aria-pressed') : null};
})())
"""

SEARCH_QUERIES = [
    "how do I verify",
    "skill discovery",
    "security consent",
    "context window",
    "accessibility contrast",
    "install a skill",
    "test my code",
]


def _cli_ranking(query: str, limit: int = 6) -> list:
    """Ask the real CLI for its ranking, so the browser can be held to it."""
    cli = ROOT / "agent-pack" / "bin" / "atlas.py"
    proc = subprocess.run(
        [sys.executable, str(cli), "search", query, "--json", "--limit", str(limit)],
        capture_output=True, text=True, timeout=60,
    )
    if proc.returncode != 0:
        return []
    return [e["id"] for e in json.loads(proc.stdout)]


def _browser_ranking(url: str, queries: list) -> dict:
    """Run every query in ONE page session and collect the rendered hrefs.

    A fresh session per query cannot work: the results live in the DOM that the
    previous query produced, so the page has to stay loaded. Each query gets its
    own callback chain because WebKitGTK cannot resolve a Promise from
    run_javascript ("Unsupported result type").
    """
    results: dict = {}
    view = WebKit2.WebView()
    window = Gtk.Window()
    window.set_default_size(1280, 900)
    window.add(view)
    window.show_all()

    def evaluate(code, callback):
        def done(view_ref, res, user_data=None):
            try:
                callback(view_ref.run_javascript_finish(res).get_js_value().to_string())
            except Exception:  # noqa: BLE001 - a failed eval yields no result
                callback("")
        view.run_javascript(code, None, done, None)

    def ask(index: int) -> bool:
        if index >= len(queries):
            Gtk.main_quit()
            return False
        query = queries[index]

        def read(_ignored=None) -> bool:
            def store(raw: str) -> None:
                results[query] = (
                    [h.replace("read/agent-pack/", "").replace(".html", "") for h in json.loads(raw)]
                    if raw.startswith("[") else []
                )
                ask(index + 1)
            evaluate(
                "(() => JSON.stringify([...document.querySelectorAll("
                "'#searchResults a.result')].map(a => a.getAttribute('href'))))()",
                store,
            )
            return False

        evaluate(
            "(() => { const el = document.getElementById('skillSearch');"
            f" if (!el) return 'noinput'; el.value = {json.dumps(query)};"
            " el.dispatchEvent(new Event('input', {bubbles: true})); return 'ok'; })()",
            lambda _r: GLib.timeout_add(700, read),
        )
        return False

    def start(_view=None, event=None) -> bool:
        GLib.timeout_add(1400, ask, 0)
        return False

    view.connect("load-changed",
                 lambda v, e: start() if e == WebKit2.LoadEvent.FINISHED else None)
    view.load_uri(url)
    GLib.timeout_add(90000, lambda: (Gtk.main_quit(), False)[1])
    Gtk.main()
    return results


def _cli_parity(url: str) -> dict:
    """Compare the browser demo against `atlas.py search` for every query."""
    web = _browser_ranking(url, SEARCH_QUERIES)
    mismatches = []
    for query in SEARCH_QUERIES:
        cli_ids = [i.replace(".md", "") for i in _cli_ranking(query)]
        web_ids = web.get(query, [])
        if not web_ids:
            mismatches.append(f"{query!r}: browser returned nothing")
        elif cli_ids[: len(web_ids)] != web_ids:
            mismatches.append(f"{query!r}: cli={cli_ids[:3]} web={web_ids[:3]}")
    return {
        "ok": not mismatches,
        "detail": f"{len(SEARCH_QUERIES)} queries agree" if not mismatches
                  else f"{len(mismatches)} differ",
        "mismatches": mismatches,
    }


def main() -> int:
    if not INDEX.is_file():
        print(f"error: {INDEX} not found")
        return 2
    url = INDEX.as_uri()

    # --- desktop -----------------------------------------------------------
    desktop = render(url, 1280, 900, PROBE)
    d = desktop.get("result", {})
    if "error" in desktop:
        record("desktop render", False, desktop["error"][:200])
    else:
        d = desktop["result"]
        record("desktop: page renders", d["mainHeight"] > 500, f"main height {d['mainHeight']}px")
        record("desktop: JS booted", d["jsEnabled"])
        record("desktop: catalog rendered by JS", d["catalogCards"] > 0, f"{d['catalogCards']} cards")
        # The page may only flag what the catalog actually marks unverified.
        # Requiring at least one badge asserted a fact about the data, not the
        # page, and broke as soon as every license had been read. What must hold
        # is agreement: badge count == catalog entries whose license says
        # NOT VERIFIED.
        expected_flags = sum(
            1 for s in json.loads(CATALOG.read_text(encoding="utf-8"))["skills"]
            if "NOT VERIFIED" in s.get("license", "").upper()
        )
        record("desktop: unverified license badge matches catalog",
               d["unverifiedLicenseCards"] == expected_flags,
               f"{d['unverifiedLicenseCards']} flagged, {expected_flags} expected")
        record("desktop: nav visible", d["navDisplay"] != "none" and d["navVisibleLinks"] >= 7,
               f"display={d['navDisplay']}, links={d['navVisibleLinks']}")
        record("desktop: toggle hidden", d["toggleDisplay"] == "none", f"display={d['toggleDisplay']}")
        record("desktop: no horizontal overflow", not d["horizontalOverflow"],
               f"scrollWidth={d['docScrollWidth']} vs viewport={d['viewportWidth']}")
        record("desktop: sections not stuck hidden", d["hiddenSections"] == 0, f"{d['hiddenSections']} hidden")
        record("desktop: no decorative canvas", d["canvasCount"] == 0,
               f"{d['canvasCount']} canvas element(s)")
        record("desktop: single h1 / no level skips", d["h1Count"] == 1 and d["levelSkips"] == 0,
               f"h1={d['h1Count']}, skips={d['levelSkips']}")
        record("desktop: table caption present", bool(d["tableCaption"]))
        record("desktop: muted token is defined", bool(d["textMuted"]) and d["textMuted"] != "none",
               d["textMuted"])
        record("desktop: muted text meets AA on this background",
               _contrast(d["mutedColor"], d["bgColor"]) >= 4.5,
               f"{_contrast(d['mutedColor'], d['bgColor'])}:1")

    # --- mobile ------------------------------------------------------------
    mobile = render(url, 360, 780, PROBE)
    m = mobile.get("result", {})
    if "error" in mobile:
        record("mobile render", False, mobile["error"][:200])
    else:
        m = mobile["result"]
        record("mobile(360): no horizontal overflow", not m["horizontalOverflow"],
               f"scrollWidth={m['docScrollWidth']} vs viewport={m['viewportWidth']}")
        record("mobile(360): nav collapsed", m["navDisplay"] == "none", f"display={m['navDisplay']}")
        record("mobile(360): toggle visible", m["toggleDisplay"] != "none", f"display={m['toggleDisplay']}")
        record("mobile(360): toggle collapsed", m["toggleExpanded"] == "false")

    # --- nav toggle behaviour on mobile ------------------------------------
    click = render(url, 360, 780, CLICK_PROBE)
    c = click.get("result", {})
    if "error" in click:
        record("mobile nav toggle", False, click["error"][:200])
    else:
        c = click["result"]
        record("mobile: toggle opens the menu", c["after"]["expanded"] == "true" and c["visibleLinks"] >= 7,
               f"expanded={c['after']['expanded']}, visible links={c['visibleLinks']}")
        record("mobile: Escape closes the menu", c["escaped"]["expanded"] == "false",
               f"expanded={c['escaped']['expanded']}")

    # --- focus -------------------------------------------------------------
    focus = render(url, 1280, 900, FOCUS_PROBE)
    f = focus.get("result", {})
    if "error" in focus:
        record("focus probe", False, focus["error"][:200])
    else:
        f = focus["result"]
        record("focus: skip link is first stop", f["firstIsSkipLink"], str(f["firstTag"]))
        record("focus: search input has visible outline",
               f["searchOutline"] and f["searchOutline"]["style"] != "none",
               str(f["searchOutline"]))
        record("focus: toggle labelled", bool(f["toggleHasLabel"]), str(f["toggleHasLabel"]))
        record("focus: toggle controls nav", f["toggleControls"] == "site-nav", str(f["toggleControls"]))

    # --- no JavaScript -----------------------------------------------------
    # A JS-disabled browser never executes the inline <script>. Rather than
    # fight WebKit's settings API, serve a copy with the script removed: that
    # is exactly the DOM a user without JS would get.
    stripped = INDEX.read_text(encoding="utf-8")
    stripped = re.sub(r"<script\b[^>]*>.*?</script>", "", stripped, flags=re.S)
    nojs_file = Path(tempfile.mkstemp(suffix=".html")[1])
    nojs_file.write_text(stripped, encoding="utf-8")
    try:
        nojs = render(nojs_file.as_uri(), 1280, 900, PROBE_NOJS, timeout_ms=6000)
    finally:
        nojs_file.unlink(missing_ok=True)
    n = nojs.get("result", {})
    if "error" in nojs:
        record("no-JS render", False, nojs["error"][:200])
    else:
        record("no-JS: catalog still renders", n["catalogCards"] > 0, f"{n['catalogCards']} cards")
        record("no-JS: details fallback present", n["detailsCount"] == n["catalogCards"], f"{n['detailsCount']} <details>")
        record("no-JS: content is readable", bool(n["firstCardTitle"]), str(n["firstCardTitle"]))

    # --- catalog search and filters ---------------------------------------
    catalog_probe = render(url, 1280, 900, CATALOG_PROBE)
    cp = catalog_probe.get("result", {})
    if "error" in catalog_probe:
        record("catalog probe", False, catalog_probe["error"][:200])
    else:
        record("catalog: text search present", bool(cp["hasInput"]))
        record("catalog: filters expose aria-pressed",
               cp["pressed"] and cp["pressed"][0] == "true"
               and all(v == "false" for v in cp["pressed"][1:]),
               str(cp["pressed"]))
        record("catalog: filter labels carry counts",
               all("(" in label for label in cp["counts"]), str(cp["counts"]))
        record("catalog: result count is live", cp["live"] == "polite", str(cp["status"]))

    catalog_after = render(url, 1280, 900, CATALOG_AFTER_PROBE)
    ca = catalog_after.get("result", {})
    if "error" in catalog_after:
        record("catalog filter probe", False, catalog_after["error"][:200])
    else:
        record("catalog: category filter sets aria-pressed",
               ca["researchPressed"] == "true", str(ca["researchPressed"]))

    # --- the demo must agree with the CLI ----------------------------------
    # A demo that ranks differently from `atlas.py search` would teach visitors
    # a retrieval order the tool cannot reproduce.
    parity = _cli_parity(url)
    record("demo: browser ranking matches the CLI", parity["ok"], parity["detail"])
    if not parity["ok"]:
        for line in parity["mismatches"][:5]:
            print(f"       {line}")

    # --- report ------------------------------------------------------------
    failed = [r for r in results if not r[1]]
    for name, ok, detail in results:
        mark = "ok  " if ok else "FAIL"
        line = f"  {mark} {name}"
        if not ok and not detail:
            # Never print a bare FAIL: CI truncates and reorders this output,
            # and a nameless failure reads as the first ok-line above it.
            detail = "(no detail recorded)"
        if detail and (not ok or os.environ.get("VERBOSE")):
            line += f"  ({detail})"
        print(line)
    print()
    if failed:
        # Repeat the failures right above the count: callers keep only the tail
        # of this output, and a failure printed above that window is lost while
        # the count still reports it.
        for name, _ok, detail in failed:
            print(f"  FAIL {name}" + (f"  ({detail})" if detail else ""))
        print(f"{len(failed)} of {len(results)} browser check(s) FAILED")
        return 1
    print(f"All {len(results)} browser checks passed (WebKitGTK, real layout engine).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
