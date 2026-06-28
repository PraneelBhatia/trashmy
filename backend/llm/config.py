"""Environment-driven LLM configuration for Cerebras + Gemini hybrid stack."""

from __future__ import annotations

import os
from enum import Enum
from pathlib import Path

from dotenv import load_dotenv

_backend_dir = Path(__file__).resolve().parent.parent
_root_env = _backend_dir.parent / ".env"
if _root_env.exists():
    load_dotenv(_root_env, override=False)
load_dotenv(_backend_dir / ".env", override=False)

CEREBRAS_BASE_URL = "https://api.cerebras.ai/v1"
GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"

DEFAULT_CEREBRAS_MODEL_FAST = "gpt-oss-120b"
DEFAULT_CEREBRAS_MODEL_PRO = "zai-glm-4.7"
DEFAULT_GEMINI_VISION_MODEL = "gemini-3.1-flash-lite"
DEFAULT_GEMINI_EMBEDDING_MODEL = "text-embedding-004"
DEFAULT_AGENT_LLM_PROVIDER = "gemini"  # gemini | cerebras


class TaskRole(str, Enum):
    """Routes text inference to fast vs pro Cerebras models."""

    FAST = "fast"
    PRO = "pro"
    VISION = "vision"
    EMBEDDING = "embedding"


def get_cerebras_api_key() -> str:
    """Primary Cerebras key, with KEY2 fallback."""
    return os.getenv("CEREBRAS_API_KEY", "") or os.getenv("CEREBRAS_API_KEY2", "")


def get_gemini_api_key() -> str:
    return os.getenv("GEMINI_API_KEY", "")


def get_cerebras_model(role: TaskRole | str) -> str:
    if isinstance(role, str):
        role = TaskRole(role)
    if role == TaskRole.PRO:
        return os.getenv("CEREBRAS_MODEL_PRO", DEFAULT_CEREBRAS_MODEL_PRO)
    return os.getenv("CEREBRAS_MODEL_FAST", DEFAULT_CEREBRAS_MODEL_FAST)


def get_gemini_vision_model() -> str:
    return os.getenv("GEMINI_VISION_MODEL", DEFAULT_GEMINI_VISION_MODEL)


def get_gemini_embedding_model() -> str:
    return os.getenv("GEMINI_EMBEDDING_MODEL", DEFAULT_GEMINI_EMBEDDING_MODEL)


def get_annotation_delay_s() -> float:
    raw = os.getenv("GEMINI_ANNOTATION_DELAY_S", "0")
    try:
        return max(0.0, float(raw))
    except ValueError:
        return 0.0


def get_agent_llm_provider() -> str:
    """Agent per-step decisions: gemini (3.1 flash lite, multimodal) or cerebras."""
    return os.getenv("AGENT_LLM_PROVIDER", DEFAULT_AGENT_LLM_PROVIDER).lower()


def agent_uses_gemini() -> bool:
    return get_agent_llm_provider() == "gemini"


def agent_inference_ready() -> bool:
    if agent_uses_gemini():
        return gemini_configured()
    return cerebras_configured()


def cerebras_configured() -> bool:
    return bool(get_cerebras_api_key())


def gemini_configured() -> bool:
    return bool(get_gemini_api_key())
