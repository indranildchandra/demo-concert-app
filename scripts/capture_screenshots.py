"""Capture reference screenshots of THALAM at mobile, tablet and desktop sizes.

Usage:
    bun run build && bunx vite preview --port 4173 --strictPort --host 127.0.0.1
    pip install playwright pillow && python -m playwright install chromium
    python scripts/capture_screenshots.py            # writes demo/screenshots/<device>/*.webp

The script walks the main booking flow (home, city picker, genre filter, dark mode,
My Passes, concert detail, squad split, add friend, custom split, QR pass, paid
state, settled pass) and exits non-zero if a step cannot be completed, the page
throws, or any two visible elements overlap. So it doubles as a layout smoke test.

Full-page captures resize the viewport to the page height instead of using
Playwright's stitched full_page mode. Stitching paints fixed and sticky bars at
the first viewport's position, which makes them look like they overlap content
in the image even though the live page is fine.
"""

import io
import os
import re
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

BASE = os.environ.get("THALAM_URL", "http://127.0.0.1:4173/")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "demo", "screenshots")
AXE_PATH = os.path.join(ROOT, "node_modules", "axe-core", "axe.min.js")

DEVICES = {
    "mobile": dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True),
    "tablet": dict(viewport={"width": 820, "height": 1180}, device_scale_factor=2, is_mobile=True, has_touch=True),
    "desktop": dict(viewport={"width": 1440, "height": 900}, device_scale_factor=1),
}
KOCHI = {"latitude": 9.9312, "longitude": 76.2673}
failures = []

# Reports pairs of visible text or control elements that overlap within the same
# layer (page flow, a fixed/sticky bar, or a dialog), plus controls hidden under a
# fixed bar at the start or end of the page.
OVERLAP_JS = r"""
() => {
  const layerOf = (el) => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (n.getAttribute('role') === 'dialog') return 'dialog';
      if (cs.position === 'fixed' || cs.position === 'sticky') return n;
    }
    return 'flow';
  };
  const isVisible = (el, r) => {
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false;
    for (let n = el; n; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false;
      if (n.getAttribute && n.getAttribute('aria-hidden') === 'true' && n.tagName !== 'svg') return false;
    }
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  const els = [];
  document.querySelectorAll('body *').forEach((el) => {
    const tag = el.tagName.toLowerCase();
    const hasText = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim().length);
    const interactive = ['button', 'input', 'select', 'textarea', 'a'].includes(tag);
    if (!hasText && !interactive) return;
    const r = el.getBoundingClientRect();
    if (!isVisible(el, r)) return;
    // tighten text elements to their text box
    let box = r;
    if (hasText && !interactive) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rr = range.getBoundingClientRect();
      if (rr.width > 1 && rr.height > 1) box = rr;
    }
    els.push({ el, box, layer: layerOf(el), label: (el.innerText || el.value || el.getAttribute('aria-label') || tag).trim().slice(0, 40) });
  });
  const issues = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j];
    if (a.layer !== b.layer) continue;
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const ix = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
    const iy = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
    if (ix > 3 && iy > 3) issues.push(`overlap: "${a.label}" x "${b.label}" (${Math.round(ix)}x${Math.round(iy)}px)`);
  }
  // content hidden under fixed/sticky bars
  const bars = [...document.querySelectorAll('body *')].filter((n) => {
    const cs = getComputedStyle(n); const r = n.getBoundingClientRect();
    return (cs.position === 'fixed' || cs.position === 'sticky') && r.width > innerWidth * 0.8 && r.height > 20 && r.height < innerHeight * 0.4 && n.getAttribute('role') !== 'dialog' && !n.closest('[role=dialog]') && cs.display !== 'none' && isVisible(n, r);
  }).map((n) => n.getBoundingClientRect());
  const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2;
  const atTop = scrollY < 2;
  for (const e of els) {
    if (e.layer !== 'flow' || !e.el.matches('button, a, input')) continue;
    for (const bar of bars) {
      const isBottomBar = bar.bottom >= innerHeight - 2, isTopBar = bar.top <= 2;
      const covered = e.box.top < bar.bottom - 2 && e.box.bottom > bar.top + 2;
      if (!covered) continue;
      if ((isBottomBar && atBottom) || (isTopBar && atTop)) issues.push(`hidden under ${isBottomBar ? 'bottom' : 'top'} bar at ${atBottom ? 'end' : 'start'}: "${e.label}"`);
    }
  }
  return [...new Set(issues)];
}
"""
# Clear (X) button sits inside the search input by design; the input reserves padding for it.
ALLOWED = ("Clear search",)


def check_a11y(page, device, name):
    if not os.path.exists(AXE_PATH):
        return
    if not page.evaluate("() => typeof window.axe !== 'undefined'"):
        page.add_script_tag(path=AXE_PATH)
    violations = page.evaluate(
        """async () => {
            const results = await window.axe.run(document, {
                resultTypes: ['violations'],
            });
            return results.violations
                .filter((v) => v.impact === 'critical' || v.impact === 'serious')
                .map((v) => `${v.impact}: ${v.id} (${v.help}) [${v.nodes.length} node(s)]`);
        }"""
    )
    for v in violations:
        failures.append(f"[{device}] {name} a11y {v}")


def check_layout(page, device, name):
    height = page.evaluate("document.documentElement.scrollHeight")
    vh = page.viewport_size["height"]
    for y in sorted({0, max(0, (height - vh) // 2), max(0, height - vh)}):
        page.evaluate(f"window.scrollTo(0, {y})")
        page.wait_for_timeout(200)
        for issue in page.evaluate(OVERLAP_JS):
            if not any(a in issue for a in ALLOWED):
                failures.append(f"[{device}] {name} (scroll {y}px): {issue}")
    page.evaluate("window.scrollTo(0, 0)")
    check_a11y(page, device, name)


def visible(locator):
    for i in range(locator.count()):
        if locator.nth(i).is_visible():
            return locator.nth(i)
    return None


def click(device, step, locator):
    el = visible(locator)
    if el is None:
        failures.append(f"[{device}] {step}: no visible element")
        return False
    el.click()
    el.page.wait_for_timeout(500)
    return True


def shot(page, device, name, full=False):
    page.wait_for_timeout(600)
    if not full:
        check_layout(page, device, name)
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(200)
    if full:
        size = page.viewport_size
        page.set_viewport_size({"width": size["width"], "height": page.evaluate("document.documentElement.scrollHeight")})
        page.wait_for_timeout(500)
        png = page.screenshot()
        page.set_viewport_size(size)
        page.wait_for_timeout(300)
    else:
        png = page.screenshot()
    path = os.path.join(OUT, device, f"{name}.webp")
    Image.open(io.BytesIO(png)).save(path, "WEBP", quality=82, method=6)


def run(device, opts, browser):
    os.makedirs(os.path.join(OUT, device), exist_ok=True)
    ctx = browser.new_context(**opts, permissions=["geolocation"], geolocation=KOCHI)
    page = ctx.new_page()
    page.on("pageerror", lambda e: failures.append(f"[{device}] page error: {e}"))
    page.goto(BASE)
    page.wait_for_load_state("networkidle")
    city = page.locator("[aria-label^='Selected city']")
    pay = page.get_by_role("button", name=re.compile(r"^Pay .*Send Links"))

    shot(page, device, "01-home-discovery")

    if click(device, "open city picker", city):
        shot(page, device, "02-city-picker")
        click(device, "pick Jaipur", page.locator("[role=dialog]").get_by_role("button", name=re.compile(r"^Jaipur")))
        shot(page, device, "03-home-city-jaipur")
    if click(device, "reopen city picker", city):
        click(device, "pick Kochi", page.locator("[role=dialog]").get_by_role("button", name=re.compile(r"^Kochi")))

    if click(device, "genre tab", page.get_by_role("tab", name="Electronic")):
        shot(page, device, "04-home-genre-filter")
        click(device, "reset genre", page.get_by_role("tab", name="All Gigs"))

    if click(device, "dark mode", page.locator("[aria-label='Switch to dark mode'], [aria-label='Switch to dark theme']")):
        shot(page, device, "05-home-dark-mode")
        click(device, "light mode", page.locator("[aria-label='Switch to light mode'], [aria-label='Switch to light theme']"))

    if click(device, "My Passes", page.get_by_role("button", name="My Passes")):
        shot(page, device, "06-my-passes-before-booking")
        click(device, "back to discovery", page.get_by_role("button", name=re.compile(r"^Discover Gigs in")))

    if not click(device, "Pick Passes", page.get_by_role("button", name="Pick Passes")):
        ctx.close()
        return
    click(device, "increase pass count", page.locator("[aria-label='Increase pass count']"))
    shot(page, device, "07-concert-detail-pass-selection")

    if not click(device, "Continue to Squad Split", page.get_by_role("button", name="Continue to Squad Split")):
        ctx.close()
        return
    shot(page, device, "08-squad-split-equal")

    if click(device, "Add friend", page.get_by_role("button", name="Add friend")):
        shot(page, device, "09-add-friend-sheet")
        contacts = page.locator("[role='dialog'] button").filter(has_text="@")
        if not click(device, "quick-add contact", contacts):
            click(device, "close add friend", page.locator("[aria-label='Close add friend sheet']"))

    if click(device, "Custom amounts", page.get_by_role("button", name="Custom amounts")):
        shot(page, device, "10-squad-split-custom")
        click(device, "Equal split", page.get_by_role("button", name="Equal split"))

    if click(device, "Pay & Send Links", pay):
        page.wait_for_url("**#pass", timeout=8000)
        shot(page, device, "11-booked-qr-pass")
        shot(page, device, "12-booked-qr-pass-full", full=True)
        # Back after paying shows the paid state instead of a second checkout
        page.go_back()
        page.wait_for_timeout(600)
        shot(page, device, "13-split-after-payment")
        if click(device, "View Booked QR Pass", page.get_by_role("button", name="View Booked QR Pass")):
            for _ in range(8):
                if visible(page.get_by_role("button", name="Mark Paid")) is None:
                    break
                click(device, "Mark Paid", page.get_by_role("button", name="Mark Paid"))
            shot(page, device, "14-qr-pass-all-settled")
    ctx.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for device, opts in DEVICES.items():
            run(device, opts, browser)
        browser.close()
    if failures:
        print("\n".join(failures))
        sys.exit(1)
    print(f"Screenshots written to {OUT}")
