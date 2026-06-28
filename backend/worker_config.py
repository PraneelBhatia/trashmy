"""Runtime tuning for browser memory and horizontal scale."""

from __future__ import annotations

import os


def use_modal_workers() -> bool:
    return os.getenv("USE_MODAL", "false").lower() == "true"


def num_browsers(agent_count: int) -> int:
    """Chromium processes for local swarm. Default 1 keeps RAM under ~500MB."""
    raw = int(os.getenv("NUM_BROWSERS", "1"))
    return max(1, min(raw, agent_count))


def browser_concurrency() -> int:
    """Max parallel Playwright contexts per Chromium process."""
    raw = int(os.getenv("BROWSER_CONCURRENCY", "2"))
    return max(1, raw)


def modal_concurrency() -> int:
    """Max parallel Modal agent containers per audit."""
    raw = int(os.getenv("MODAL_CONCURRENCY", "12"))
    return max(1, raw)


def skip_step_screenshots() -> bool:
    """Skip per-step screenshots to cut memory and WS payload size."""
    return os.getenv("SKIP_STEP_SCREENSHOTS", "false").lower() == "true"
