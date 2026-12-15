/** Cache tags shared by storefront queries (`cacheTag`) and admin mutations (`updateTag`). */
export const TAGS = {
  /** products, categories, brands, colors, materials */
  catalog: "catalog",
  reviews: "reviews",
  settings: "settings",
  shipping: "shipping",
  testimonials: "testimonials",
  blog: "blog",
  /** provinces & cities (only change through the GeoSeeder) */
  geo: "geo",
} as const;
