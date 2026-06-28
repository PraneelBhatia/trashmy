## Learned User Preferences

- Prefer minimal black-and-white UI; avoid em dashes and decorative effects
- Prefer GCP for hosting; user has GCP access and wants solutions that use available GCP tooling
- Prefer gemini-3.1-flash-lite for fast multimodal agent and vision calls
- Prefer latest low-cost models over older tiers like gemini-2.0-flash
- gemini-research skill should use gemini-3.5-flash

## Learned Workspace Facts

- Gemm4 is the trashmytech website audit app (cloned from pranjalbhatia710/trashmytech)
- LLM architecture: Cerebras for text (agents, reports, DSPy); Gemini only for vision, embeddings, and grounding
- Default Cerebras models: gpt-oss-120b (fast), zai-glm-4.7 (pro); Gemini vision: gemini-3.1-flash-lite
- Agent step decisions use gemini-3.1-flash-lite via backend/llm/agent_decision.py
- Playwright browser automation runs server-side; RAM is a scaling constraint (default 1 Chromium process)
- Stripe one-time $5 payment flow is partially implemented alongside NextAuth Google OAuth
- GCP deployment config lives in deploy/gcp/ (Cloud Run API, Cloud SQL, Memorystore Redis)
- Optional Modal workers (USE_MODAL=true) enable horizontal browser scaling
