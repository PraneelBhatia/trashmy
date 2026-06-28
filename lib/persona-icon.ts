/** Resolve which persona SVG to show from id, name, or category. */

export type PersonaIconKey =
  | "low-vision"
  | "keyboard"
  | "screen-reader"
  | "form-anarchist"
  | "rage-quitter"
  | "mobile-user"
  | "trust-privacy"
  | "cart-tester"
  | "speed-runner"
  | "power-user"
  | "accessibility"
  | "demographic"
  | "chaos"
  | "behavioral"
  | "portfolio"
  | "content-seo"
  | "mobile"
  | "performance"
  | "usability"
  | "security";

const BACKEND_ID_MAP: Record<string, PersonaIconKey> = {
  A1: "low-vision",
  A2: "keyboard",
  A3: "screen-reader",
  C1: "form-anarchist",
  C2: "rage-quitter",
  C3: "chaos",
  B2: "power-user",
  B5: "behavioral",
  D3: "mobile-user",
  S1: "content-seo",
  S2: "content-seo",
  S3: "trust-privacy",
  S4: "content-seo",
  S5: "performance",
  P1: "portfolio",
  P2: "portfolio",
};

const ID_MAP: Record<string, PersonaIconKey> = {
  "margaret-68": "low-vision",
  "james-74": "keyboard",
  "priya-31": "screen-reader",
  "form-anarchist": "form-anarchist",
  "rage-quitter": "rage-quitter",
  "aiko-22": "mobile-user",
  "dana-41": "trust-privacy",
  "marco-28": "cart-tester",
  "speed-runner": "speed-runner",
  "kai-26": "power-user",
};

const NAME_MAP: Record<string, PersonaIconKey> = {
  formanarchist: "form-anarchist",
  ragequitter: "rage-quitter",
  speedrunner: "speed-runner",
};

const CATEGORY_MAP: Record<string, PersonaIconKey> = {
  accessibility: "accessibility",
  demographic: "demographic",
  chaos: "chaos",
  behavioral: "behavioral",
  portfolio: "portfolio",
  content_seo: "content-seo",
  mobile: "mobile",
  performance: "performance",
  usability: "usability",
  security: "security",
};

function normalizeSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function resolvePersonaIconKey(
  id?: string | null,
  name?: string | null,
  category?: string | null,
): PersonaIconKey {
  if (id) {
    const raw = id.trim();
    if (BACKEND_ID_MAP[raw]) return BACKEND_ID_MAP[raw];

    const slug = normalizeSlug(id);
    if (ID_MAP[slug]) return ID_MAP[slug];
  }

  if (name) {
    const compact = normalizeName(name);
    if (NAME_MAP[compact]) return NAME_MAP[compact];

    const slug = normalizeSlug(name);
    if (ID_MAP[slug]) return ID_MAP[slug];
  }

  if (category) {
    const cat = category.toLowerCase();
    if (CATEGORY_MAP[cat]) return CATEGORY_MAP[cat];
  }

  return "demographic";
}

export function personaIconSrc(key: PersonaIconKey): string {
  return `/personas/${key}.svg`;
}
