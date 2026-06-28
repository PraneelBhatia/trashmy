"""Task-based routing: Cerebras for text, Gemini for vision/embeddings."""

from __future__ import annotations

from openai import OpenAI

from llm.cerebras import get_cerebras_client, model_for_role
from llm.config import TaskRole, cerebras_configured, gemini_configured
from llm.gemini import get_embedding_client, get_vision_client, embedding_model, vision_model


def get_client_for_task(role: TaskRole) -> OpenAI:
    """Return the provider client appropriate for the task role."""
    if role in (TaskRole.FAST, TaskRole.PRO):
        return get_cerebras_client()
    if role == TaskRole.VISION:
        return get_vision_client()
    if role == TaskRole.EMBEDDING:
        client = get_embedding_client()
        if client is None:
            raise RuntimeError("GEMINI_API_KEY is not set — required for embeddings")
        return client

    exhaustive: TaskRole = role
    raise ValueError(f"Unsupported task role: {exhaustive}")


def get_model_for_task(role: TaskRole) -> str:
    """Return the model id for a task role."""
    if role in (TaskRole.FAST, TaskRole.PRO):
        return model_for_role(role)
    if role == TaskRole.VISION:
        return vision_model()
    if role == TaskRole.EMBEDDING:
        return embedding_model()

    exhaustive: TaskRole = role
    raise ValueError(f"Unsupported task role: {exhaustive}")


def text_inference_ready() -> bool:
    return cerebras_configured()


def vision_inference_ready() -> bool:
    return gemini_configured()
