"""Gemini clients for vision annotations and embeddings only."""

from __future__ import annotations

from openai import OpenAI

from llm.config import (
    GEMINI_BASE_URL,
    get_gemini_api_key,
    get_gemini_embedding_model,
    get_gemini_vision_model,
)

_vision_client: OpenAI | None = None


def get_vision_client() -> OpenAI:
    """OpenAI-compatible client for Gemini vision chat completions."""
    global _vision_client
    if _vision_client is not None:
        return _vision_client

    api_key = get_gemini_api_key()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not set — required for vision annotations")

    _vision_client = OpenAI(api_key=api_key, base_url=GEMINI_BASE_URL)
    return _vision_client


def get_embedding_client() -> OpenAI | None:
    """Same Gemini endpoint; returns None if key is missing."""
    api_key = get_gemini_api_key()
    if not api_key:
        return None
    return get_vision_client()


def vision_model() -> str:
    return get_gemini_vision_model()


def embedding_model() -> str:
    return get_gemini_embedding_model()
