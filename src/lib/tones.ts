/** Background tones editors can pick for category tiles and testimonial cards (static classes so Tailwind keeps them). */
export const TONES = [
  { value: "bg-sand", label: "شنی", swatch: "#f3eddf" },
  { value: "bg-coral-soft", label: "سبز سیج روشن", swatch: "#e0ebdf" },
  { value: "bg-cream", label: "کرم", swatch: "#fcfbf7" },
  { value: "bg-apricot/30", label: "سبز ملایم", swatch: "#e6eddf" },
] as const;

export const TONE_VALUES = TONES.map((t) => t.value) as unknown as readonly [(typeof TONES)[number]["value"], ...(typeof TONES)[number]["value"][]];

/** A color swatch: a hex color or a css gradient made only of safe characters (no url()). */
export const SWATCH_RE = /^(#[0-9a-f]{3,8}|(?:linear|radial|conic)-gradient\((?!.*url)[#0-9a-z%,.\s()-]{3,200}\))$/i;
