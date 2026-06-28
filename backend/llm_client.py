"""Backwards-compatible shim — delegates to backend/llm/ package.

Text inference (MODEL_FAST, MODEL_PRO, get_client) → Cerebras.
Vision callers should import from llm.gemini directly.
"""

from llm.cerebras import get_text_client as get_client
from llm.config import TaskRole, get_cerebras_model

MODEL_FAST: str = get_cerebras_model(TaskRole.FAST)
MODEL_PRO: str = get_cerebras_model(TaskRole.PRO)

__all__ = ["MODEL_FAST", "MODEL_PRO", "get_client"]
