"""trashmy.tech -- Lite analysis mode configuration.

When ANALYSIS_MODE=lite (the default):
- SKIP: Google PageSpeed API, Mozilla Observatory, Google Safe Browsing,
        Website Carbon, Green Web Foundation
- KEEP: Playwright agents (local, free), axe-core (free, runs in browser),
        SSL check (native Python ssl module), DNS check (native dnspython),
        RDAP/WHOIS (free public API), technology detection (local regex),
        robots.txt fetch (simple GET), sitemap.xml existence check (simple GET)
- Text LLM: Cerebras (CEREBRAS_MODEL_FAST / CEREBRAS_MODEL_PRO)
- Vision/embeddings: Gemini (GEMINI_API_KEY)

When ANALYSIS_MODE=full:
- Run ALL external APIs (PageSpeed, Observatory, Safe Browsing, Carbon, etc.)
- Same LLM split: Cerebras text, Gemini vision/embeddings/grounding
"""

from __future__ import annotations

import logging
import os

from llm.config import TaskRole, get_cerebras_model

log = logging.getLogger("trashmy.analysis_lite")

ANALYSIS_MODE: str = os.getenv("ANALYSIS_MODE", "lite")

if ANALYSIS_MODE not in ("lite", "full"):
    log.warning(
        "ANALYSIS_MODE=%r is not recognized; falling back to 'lite'. "
        "Valid values: 'lite', 'full'.",
        ANALYSIS_MODE,
    )
    ANALYSIS_MODE = "lite"


def should_run_external_apis() -> bool:
    """Return True if the expensive external APIs should be called."""
    return ANALYSIS_MODE == "full"


def get_cerebras_model_for_role(role: str = "fast") -> str:
    """Return the Cerebras model name for fast or pro text tasks."""
    task_role = TaskRole.PRO if role == "pro" else TaskRole.FAST
    return get_cerebras_model(task_role)


LITE_CHECKS: list[str] = [
    "ssl_check",
    "dns_check",
    "rdap_whois",
    "tech_detection",
    "robots_txt",
    "sitemap_check",
]


def get_lite_external_checks() -> list[str]:
    return list(LITE_CHECKS)


PAID_CHECKS: list[str] = [
    "pagespeed",
    "observatory",
    "safe_browsing",
    "carbon",
    "green_web",
]


def get_analysis_mode() -> str:
    return ANALYSIS_MODE
