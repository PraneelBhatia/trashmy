"""Unified LLM provider layer — Cerebras text, Gemini vision/embeddings."""

from llm.config import (
    TaskRole,
    cerebras_configured,
    gemini_configured,
    get_annotation_delay_s,
    get_cerebras_api_key,
    get_cerebras_model,
    get_gemini_api_key,
    get_gemini_vision_model,
)
from llm.cerebras import get_cerebras_client, get_text_client, model_for_role
from llm.gemini import (
    embedding_model,
    get_embedding_client,
    get_vision_client,
    vision_model,
)
from llm.router import (
    get_client_for_task,
    get_model_for_task,
    text_inference_ready,
    vision_inference_ready,
)

__all__ = [
    "TaskRole",
    "cerebras_configured",
    "gemini_configured",
    "get_annotation_delay_s",
    "get_cerebras_api_key",
    "get_cerebras_client",
    "get_cerebras_model",
    "get_client_for_task",
    "get_embedding_client",
    "get_gemini_api_key",
    "get_gemini_vision_model",
    "get_model_for_task",
    "get_text_client",
    "get_vision_client",
    "model_for_role",
    "text_inference_ready",
    "vision_inference_ready",
    "vision_model",
    "embedding_model",
]
