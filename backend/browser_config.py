"""Chromium launch options for Docker / Cloud Run / GCE."""

from __future__ import annotations

import os


def chromium_launch_options(*, headless: bool = True, slow_mo: int = 0) -> dict[str, object]:
    """Launch kwargs safe inside containers with limited /dev/shm."""
    args = [
        "--disable-dev-shm-usage",
        "--no-sandbox",
    ]
    if os.getenv("PLAYWRIGHT_DISABLE_GPU", "true").lower() == "true":
        args.append("--disable-gpu")

    opts: dict[str, object] = {"headless": headless, "args": args}
    if slow_mo:
        opts["slow_mo"] = slow_mo
    return opts
