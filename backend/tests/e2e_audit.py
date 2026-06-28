#!/usr/bin/env python3
"""End-to-end audit test: POST test, WebSocket pipeline, validate report.

Usage:
    cd backend && python tests/e2e_audit.py
    python tests/e2e_audit.py --url https://praneelbhatia.com --mode fast
    python tests/e2e_audit.py --api http://localhost:8000
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import sys
import time
from pathlib import Path
from typing import Any

import httpx
import websockets

BACKEND_DIR = Path(__file__).resolve().parent.parent
DEFAULT_URL = "https://praneelbhatia.com"
DEFAULT_API = os.getenv("E2E_API_URL", "http://localhost:8000")
DEFAULT_MODE = "fast"
DEFAULT_TIMEOUT_S = 900
WS_RECV_TIMEOUT_S = 300  # reporting/DSPy can stall on Cerebras rate limits


def _ws_url(api_base: str, test_id: str) -> str:
    return api_base.replace("https://", "wss://").replace("http://", "ws://") + f"/ws/{test_id}"


def _fail(msg: str) -> None:
    print(f"FAIL: {msg}", file=sys.stderr)
    sys.exit(1)


def _ok(msg: str) -> None:
    print(f"OK: {msg}")


async def wait_for_server(api_base: str, timeout_s: float = 60) -> None:
    deadline = time.monotonic() + timeout_s
    async with httpx.AsyncClient() as client:
        while time.monotonic() < deadline:
            try:
                r = await client.get(f"{api_base}/v1/health", timeout=5)
                if r.status_code == 200:
                    data = r.json()
                    print(f"Server ready — agents={data.get('agent_count')} modal={data.get('use_modal')}")
                    return
            except httpx.HTTPError:
                pass
            await asyncio.sleep(1)
    _fail(f"Backend not reachable at {api_base} after {timeout_s}s")


async def create_test(
    api_base: str,
    url: str,
    mode: str,
    force_refresh: bool,
) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            f"{api_base}/v1/tests",
            json={"url": url, "mode": mode, "force_refresh": force_refresh},
        )
        if r.status_code != 200:
            _fail(f"POST /v1/tests → {r.status_code}: {r.text[:300]}")
        return r.json()


async def fetch_test(api_base: str, test_id: str) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(f"{api_base}/v1/tests/{test_id}")
        if r.status_code != 200:
            _fail(f"GET /v1/tests/{test_id} → {r.status_code}")
        return r.json()


async def run_pipeline_ws(ws_url: str, api_base: str, test_id: str, timeout_s: float) -> dict[str, Any]:
    report: dict[str, Any] | None = None
    phases_seen: set[str] = set()
    deadline = time.monotonic() + timeout_s

    async with websockets.connect(ws_url, open_timeout=30, close_timeout=5) as ws:
        print(f"WebSocket connected → {ws_url}")
        while time.monotonic() < deadline:
            wait = min(WS_RECV_TIMEOUT_S, deadline - time.monotonic())
            if wait <= 0:
                break
            try:
                raw = await asyncio.wait_for(ws.recv(), timeout=wait)
            except asyncio.TimeoutError:
                # REST fallback while DSPy/reporting runs (no WS traffic)
                test = await fetch_test(api_base, test_id)
                st = test.get("status")
                if st == "complete" and test.get("report"):
                    report = test["report"]
                    print("  report complete (via REST poll)")
                    break
                if st == "error":
                    _fail(test.get("error") or "pipeline error")
                print(f"  still {st}… (no WS activity, polling REST)")
                continue

            msg = json.loads(raw)
            phase = msg.get("phase", "")
            status = msg.get("status", "")
            if phase:
                phases_seen.add(phase)

            if phase == "error":
                _fail(msg.get("message", "unknown pipeline error"))

            if phase == "crawling" and status == "complete":
                data = msg.get("data") or {}
                print(
                    f"  crawl done — title={data.get('page_title', '?')!r} "
                    f"links={data.get('links_count', 0)} a11y={data.get('accessibility_violations_count', 0)}"
                )
            elif phase == "swarming" and status == "started":
                print(f"  swarm started — {msg.get('agent_count', '?')} agents")
            elif phase == "swarming" and msg.get("agent_id") and status == "complete":
                print(f"  agent done — {msg.get('persona_name', msg.get('agent_id'))}")
            elif phase == "reporting" and status == "complete":
                report = msg.get("report")
                print("  report complete")
                break

            if phase == "reporting" and status == "started":
                print("  scoring / reporting…")

    if report is None:
        test = await fetch_test(api_base, test_id)
        if test.get("status") == "complete" and test.get("report"):
            report = test["report"]
        else:
            _fail(f"Pipeline did not finish (status={test.get('status')}, phases={sorted(phases_seen)})")
    return report


def _extract_score(report: dict[str, Any]) -> float | None:
    for key in ("overall_score", "score"):
        val = report.get(key)
        if isinstance(val, (int, float)):
            return float(val)
    composite = report.get("composite_scores") or {}
    val = composite.get("overall_score")
    if isinstance(val, (int, float)):
        return float(val)
    return None


def validate_report(report: dict[str, Any], url: str) -> None:
    score = _extract_score(report)
    if score is None:
        _fail("Report missing overall_score (checked top-level and composite_scores)")

    sessions = report.get("sessions_summary")
    if not sessions or not isinstance(sessions, list):
        _fail("Report missing sessions_summary")

    composite = report.get("composite_scores") or {}
    letter = composite.get("letter_grade") or report.get("letter_grade", "?")
    issues = report.get("total_issues") or report.get("stats", {}).get("total_issues", 0)
    title = report.get("page_title") or report.get("title") or "(none)"
    print()
    print("=" * 60)
    print(f"URL:     {url}")
    print(f"Score:   {score}/100 ({letter})")
    print(f"Agents:  {len(sessions)}")
    print(f"Issues:  {issues}")
    print(f"Title:   {title}")
    print("=" * 60)

    _ok(f"E2E audit passed — score {score}, {len(sessions)} agent sessions")


async def main() -> None:
    parser = argparse.ArgumentParser(description="E2E website audit test")
    parser.add_argument("--url", default=DEFAULT_URL)
    parser.add_argument("--api", default=DEFAULT_API)
    parser.add_argument("--mode", default=DEFAULT_MODE, choices=["fast", "standard", "deep"])
    parser.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT_S)
    parser.add_argument("--force-refresh", action="store_true", default=True)
    parser.add_argument("--no-force-refresh", dest="force_refresh", action="store_false")
    parser.add_argument("--skip-health-wait", action="store_true")
    args = parser.parse_args()

    # Load env for any subprocess hints
    from dotenv import load_dotenv

    load_dotenv(BACKEND_DIR.parent / ".env")
    load_dotenv(BACKEND_DIR / ".env")

    api = args.api.rstrip("/")
    print(f"E2E audit → {args.url} (mode={args.mode}, api={api})")

    if not args.skip_health_wait:
        await wait_for_server(api)

    t0 = time.monotonic()
    created = await create_test(api, args.url, args.mode, args.force_refresh)
    test_id = created["test_id"]
    print(f"Test created — id={test_id} status={created.get('status')}")

    if created.get("cached") and created.get("status") == "complete":
        report = created.get("report") or {}
        if report:
            validate_report(report if "overall_score" in report else report.get("report", report), args.url)
            print(f"Elapsed: {time.monotonic() - t0:.1f}s (cache hit)")
            return

    report = await run_pipeline_ws(_ws_url(api, test_id), api, test_id, args.timeout)
    validate_report(report, args.url)
    print(f"Elapsed: {time.monotonic() - t0:.1f}s")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nInterrupted")
        sys.exit(130)
