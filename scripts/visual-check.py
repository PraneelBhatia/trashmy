#!/usr/bin/env python3
"""Capture screenshots for visual QA. Run while dev server is on :3000."""

import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

ROUTES = [
    ("home", "http://localhost:3000/"),
    ("demo-report", "http://localhost:3000/test/demo"),
]

OUT = Path(__file__).resolve().parent.parent / "tmp" / "screenshots"


async def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1280, "height": 900})
        ok = True
        for name, url in ROUTES:
            try:
                await page.goto(url, wait_until="networkidle", timeout=60000)
                await page.wait_for_timeout(1500)
                path = OUT / f"{name}.png"
                await page.screenshot(path=str(path), full_page=True)
                print(f"OK {name} -> {path}")
            except Exception as exc:
                ok = False
                print(f"FAIL {name}: {exc}", file=sys.stderr)
        await browser.close()
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
