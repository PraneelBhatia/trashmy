"""Cerebras OpenAI-compatible client for all text inference."""

from __future__ import annotations

from openai import OpenAI

from llm.config import CEREBRAS_BASE_URL, TaskRole, get_cerebras_api_key, get_cerebras_model

_client: OpenAI | None = None


def get_cerebras_client() -> OpenAI:
    """Return a shared OpenAI client pointed at Cerebras."""
    global _client
    if _client is not None:
        return _client

    api_key = get_cerebras_api_key()
    if not api_key:
        raise RuntimeError(
            "CEREBRAS_API_KEY (or CEREBRAS_API_KEY2) is not set — required for text inference"
        )

    _client = OpenAI(api_key=api_key, base_url=CEREBRAS_BASE_URL)
    return _client


def get_text_client() -> OpenAI:
    """Alias used by the task router and backwards-compatible shims."""
    return get_cerebras_client()


def model_for_role(role: TaskRole | str) -> str:
    return get_cerebras_model(role)
