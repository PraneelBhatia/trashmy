/** Resolve persona SVG from backend id, slug, or name. Icons live at /personas/{id}.svg */

/** Lowercase persona ids: a1–a5, d1–d5, c1–c5, b1–b5, p1–p10, s1–s5, plus demo-only marco */
export type PersonaIconId =
  | "a1" | "a2" | "a3" | "a4" | "a5"
  | "d1" | "d2" | "d3" | "d4" | "d5"
  | "c1" | "c2" | "c3" | "c4" | "c5"
  | "b1" | "b2" | "b3" | "b4" | "b5"
  | "p1" | "p2" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8" | "p9" | "p10"
  | "s1" | "s2" | "s3" | "s4" | "s5"
  | "marco";

const BACKEND_IDS = new Set<string>([
  "a1", "a2", "a3", "a4", "a5",
  "d1", "d2", "d3", "d4", "d5",
  "c1", "c2", "c3", "c4", "c5",
  "b1", "b2", "b3", "b4", "b5",
  "p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10",
  "s1", "s2", "s3", "s4", "s5", "marco",
]);

/** Demo / slug aliases → backend icon id */
const SLUG_MAP: Record<string, PersonaIconId> = {
  "margaret-68": "a1",
  "james-74": "a2",
  "priya-31": "a3",
  "form-anarchist": "c2",
  formanarchist: "c2",
  "rage-quitter": "c4",
  ragequitter: "c4",
  "aiko-22": "d3",
  "dana-41": "b1",
  "marco-28": "marco",
  "speed-runner": "c3",
  speedrunner: "c3",
  "kai-26": "b5",
  googlebot: "s4",
  "social-bot": "s5",
  socialbot: "s5",
};

/** First / full name → icon id */
const NAME_MAP: Record<string, PersonaIconId> = {
  margaret: "a1",
  "margaretliu": "a1",
  james: "a2",
  "jameswhitfield": "a2",
  priya: "a3",
  "priyasharma": "a3",
  carlos: "a4",
  "carlosmendes": "a4",
  lin: "a5",
  "linzhang": "a5",
  jayden: "d1",
  "jaydenreeves": "d1",
  fatima: "d2",
  "fatimaalrashid": "d2",
  aiko: "d3",
  "aikotanaka": "d3",
  pat: "d4",
  "patdonovan": "d4",
  sam: "d5",
  "sambrennan": "d5",
  ben: "c1",
  "bentorres": "c1",
  "kainakamura": "c2",
  zara: "c3",
  "zaraphillips": "c3",
  dan: "c4",
  "danokafor": "c4",
  riley: "c5",
  "rileychen": "c5",
  monica: "b1",
  "monicareeves": "b1",
  noah: "b2",
  "noahandersen": "b2",
  suki: "b3",
  "sukipatel": "b3",
  diane: "b4",
  "dianekowalski": "b4",
  alex: "b5",
  "alexmercer": "b5",
  "alexrivera": "s2",
  david: "p1",
  "davidpark": "p1",
  sarah: "s1",
  "sarahmitchell": "s1",
  "drsarahmitchell": "s1",
  tomas: "p3",
  "tomasherrera": "p3",
  leah: "p4",
  "leahfontaine": "p4",
  marco: "p5",
  "marcowebb": "p5",
  ruth: "p6",
  "ruthkamau": "p6",
  ethan: "p7",
  "ethanbyrne": "p7",
  yuki: "p8",
  "yukiendo": "p8",
  angela: "p9",
  "angelarivera": "p9",
  jake: "p10",
  "jakelindqvist": "p10",
  rachel: "s3",
  "racheltorres": "s3",
};

const CATEGORY_FALLBACK: Record<string, PersonaIconId> = {
  accessibility: "a1",
  demographic: "d2",
  chaos: "c2",
  behavioral: "b2",
  portfolio: "p1",
  content_seo: "s1",
  mobile: "d3",
  performance: "p6",
  usability: "b3",
  security: "c2",
};

function normalizeSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function normalizeCompact(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function firstName(name: string): string {
  return name.split(/[\s,]+/)[0]?.toLowerCase() ?? "";
}

export function resolvePersonaIconKey(
  id?: string | null,
  name?: string | null,
  category?: string | null,
): string {
  if (id) {
    const raw = id.trim().toLowerCase();
    if (BACKEND_IDS.has(raw)) return raw;

    const upper = id.trim().toUpperCase();
    if (BACKEND_IDS.has(upper.toLowerCase())) return upper.toLowerCase();

    const slug = normalizeSlug(id);
    if (SLUG_MAP[slug]) return SLUG_MAP[slug];
    if (SLUG_MAP[normalizeCompact(id)]) return SLUG_MAP[normalizeCompact(id)];
  }

  if (name) {
    const compact = normalizeCompact(name);
    if (NAME_MAP[compact]) return NAME_MAP[compact];

    const fn = firstName(name);
    if (NAME_MAP[fn]) return NAME_MAP[fn];

    const slug = normalizeSlug(name);
    if (SLUG_MAP[slug]) return SLUG_MAP[slug];
  }

  if (category) {
    const cat = category.toLowerCase();
    if (CATEGORY_FALLBACK[cat]) return CATEGORY_FALLBACK[cat];
  }

  return "d2";
}

export function personaIconSrc(key: string): string {
  return `/personas/${key}.svg`;
}
