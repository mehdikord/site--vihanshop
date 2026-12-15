/** Background tones editors can pick for category tiles and testimonial cards (static classes so Tailwind keeps them). */
export const TONES = [
  { value: "bg-sand", label: "شنی", swatch: "#f6e9d8" },
  { value: "bg-coral-soft", label: "مرجانی روشن", swatch: "#ffe3d5" },
  { value: "bg-cream", label: "کرم", swatch: "#fff9f1" },
  { value: "bg-apricot/30", label: "زردآلویی", swatch: "#ffd9b8" },
] as const;

export const TONE_VALUES = TONES.map((t) => t.value) as unknown as readonly [(typeof TONES)[number]["value"], ...(typeof TONES)[number]["value"][]];

/** A color swatch: a hex color or a css gradient made only of safe characters (no url()). */
export const SWATCH_RE = /^(#[0-9a-f]{3,8}|(?:linear|radial|conic)-gradient\((?!.*url)[#0-9a-z%,.\s()-]{3,200}\))$/i;
