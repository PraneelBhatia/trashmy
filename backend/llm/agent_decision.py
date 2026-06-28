"""Per-step browser agent decisions via Gemini 3.1 Flash Lite (multimodal)."""

from __future__ import annotations

import json
import re

from openai import OpenAI

from llm.config import GEMINI_BASE_URL, get_gemini_api_key, get_gemini_vision_model

_client: OpenAI | None = None

_AGENT_JSON_SCHEMA = """Respond with ONLY valid JSON — no markdown fences:
{
  "action": "click|type|scroll|navigate|go_back|press_tab|stuck|done",
  "target": "element index like [3], visible text, or selector",
  "value": "text for type/scroll/navigate, otherwise empty string",
  "reasoning": "one sentence from this persona's perspective",
  "finding": "optional UX/a11y issue noticed, or null"
}"""


def _client_for_agent() -> OpenAI:
    global _client
    if _client is not None:
        return _client
    api_key = get_gemini_api_key()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not set — required for agent decisions")
    _client = OpenAI(api_key=api_key, base_url=GEMINI_BASE_URL)
    return _client


def _parse_json_response(text: str) -> dict:
    text = (text or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    start = text.find("{")
    end = text.rfind("}")
    if start >= 0 and end > start:
        text = text[start : end + 1]
    data = json.loads(text)
    if not isinstance(data, dict):
        raise ValueError("Agent response is not a JSON object")
    return data


def decide_with_gemini(
    persona_context: str,
    page_state: str,
    step_info: str,
    *,
    screenshot_b64: str | None = None,
) -> dict:
    """Next browser action using gemini-3.1-flash-lite (text + optional screenshot)."""
    client = _client_for_agent()
    model = get_gemini_vision_model()

    user_text = f"{page_state}\n\n{step_info}\n\n{_AGENT_JSON_SCHEMA}"
    if screenshot_b64:
        user_content: list[dict] | str = [
            {"type": "text", "text": user_text},
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{screenshot_b64}"},
            },
        ]
    else:
        user_content = user_text

    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": persona_context},
            {"role": "user", "content": user_content},
        ],
        max_tokens=512,
        temperature=0.2,
    )

    raw = response.choices[0].message.content or ""
    parsed = _parse_json_response(raw)
    return {
        "action": parsed.get("action", "stuck"),
        "target": parsed.get("target", "") or "",
        "value": parsed.get("value", "") or "",
        "reasoning": parsed.get("reasoning", "") or "",
        "finding": parsed.get("finding") or None,
    }
