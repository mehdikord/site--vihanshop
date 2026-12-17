// Reserved for the opt-in display catalog. Real products may have a null SKU.
export const SAMPLE_SKU_PREFIX = "SAMPLE-";

export function isSampleSku(sku: string | null | undefined) {
  return !!sku?.toUpperCase().startsWith(SAMPLE_SKU_PREFIX);
}

export const nonSampleProduct = {
  OR: [{ sku: null }, { sku: { not: { startsWith: SAMPLE_SKU_PREFIX } } }],
};
