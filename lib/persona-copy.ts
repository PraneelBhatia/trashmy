export const PERSONAS_INTRO =
  "Personas are AI-simulated visitors with different needs and habits. Each one browses your site like a real person: a keyboard-only user, a mobile shopper, a security tester, someone with low vision, and more. They click, scroll, and report what breaks.";

export const PERSONA_CATEGORY_BLURBS: Record<string, string> = {
  accessibility: "Uses assistive tech, keyboard-only navigation, low vision, or a screen reader.",
  demographic: "Represents a specific age, device, or background you might not test yourself.",
  chaos: "Stress-tests forms and inputs with bad data, edge cases, and adversarial behavior.",
  behavioral: "Browses impatiently: mis-clicks, rage-quits, skips instructions, tests patience.",
  portfolio: "Evaluates design portfolios, case studies, and creative work presentation.",
  content_seo: "Reads all copy and checks titles, meta tags, headings, and share previews.",
  mobile: "Uses a small phone screen and touch targets, not a desktop browser.",
  performance: "Cares about load speed, layout shift, and how snappy the site feels.",
  usability: "Follows common tasks and checks if flows, trust signals, and forms make sense.",
  security: "Probes inputs and flows for XSS, validation gaps, and obvious vulnerabilities.",
};

export function personaCategoryBlurb(category: string): string {
  return PERSONA_CATEGORY_BLURBS[category.toLowerCase()] ?? "Simulated visitor testing your site.";
}
