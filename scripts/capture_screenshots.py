"""Capture reference screenshots of THALAM at mobile, tablet and desktop sizes.

Usage:
    npm run build && npx vite preview --port 4173 --strictPort --host 127.0.0.1
    pip install playwright pillow && python -m playwright install chromium
    python scripts/capture_screenshots.py            # writes demo/screenshots/<device>/*.webp

The script walks the main booking flow (home, city picker, genre filter, dark mode,
My Passes, concert detail, squad split, add friend, custom split, QR pass) and fails
loudly if a step cannot be completed, so it doubles as a smoke test.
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

DEVICES = {
    "mobile": dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True),
    "tablet": dict(viewport={"width": 820, "height": 1180}, device_scale_factor=2, is_mobile=True, has_touch=True),
    "desktop": dict(viewport={"width": 1440, "height": 900}, device_scale_factor=1),
}
KOCHI = {"latitude": 9.9312, "longitude": 76.2673}
failures = []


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
    if not full:
        page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(600)
    png = page.screenshot(full_page=full)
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
        click(device, "pick Jaipur", page.get_by_role("button", name="Jaipur"))
        shot(page, device, "03-home-city-jaipur")
    if click(device, "reopen city picker", city):
        click(device, "pick Kochi", page.get_by_role("button", name="Kochi"))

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
