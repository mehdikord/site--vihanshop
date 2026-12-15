import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/catalog/catalog";
import { CATALOG_SORTS, getCatalog, getCatalogFacets, type CatalogFacets, type CatalogFilters, type CatalogSort } from "@/lib/server/catalog";

export const metadata: Metadata = {
  title: "همه محصولات",
  description: "لیست کامل محصولات ویهان شاپ با فیلتر دسته‌بندی، قیمت، جنس و رنگ و مرتب‌سازی حرفه‌ای.",
};

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogLoader searchParams={searchParams} />
    </Suspense>
  );
}

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** comma separated list, restricted to known values so arbitrary input never reaches the query */
const listOf = (v: string | string[] | undefined, allowed: Set<string>) =>
  Array.from(
    new Set(
      first(v)
        .split(",")
        .map((s) => s.trim())
        .filter((s) => allowed.has(s)),
    ),
  )
    .sort()
    .slice(0, 20);

const intOf = (v: string | string[] | undefined) => {
  const n = Number.parseInt(first(v), 10);
  return Number.isFinite(n) ? n : null;
};

function parseFilters(params: RawParams, facets: CatalogFacets): CatalogFilters {
  const { min: lo, max: hi } = facets.priceBounds;
  const sort = first(params.sort) as CatalogSort;

  let min = intOf(params.min);
  let max = intOf(params.max);
  if (min !== null) min = Math.min(Math.max(min, lo), hi);
  if (max !== null) max = Math.min(Math.max(max, lo), hi);
  if (min !== null && max !== null && min > max) [min, max] = [max, min];
  if (min === lo) min = null;
  if (max === hi) max = null;

  return {
    q: first(params.q).trim().slice(0, 80),
    category: listOf(params.category, new Set(facets.categories.flatMap((c) => [c.slug, ...c.children.map((s) => s.slug)]))),
    material: listOf(params.material, new Set(facets.materials.map((m) => m.name))),
    color: listOf(params.color, new Set(facets.colors.map((c) => c.name))),
    min,
    max,
    stock: first(params.stock) === "1",
    deal: first(params.deal) === "1",
    sort: CATALOG_SORTS.includes(sort) ? sort : "newest",
    page: Math.min(Math.max(intOf(params.page) ?? 1, 1), 500),
  };
}

async function CatalogLoader({ searchParams }: { searchParams: Promise<RawParams> }) {
  const [params, facets] = await Promise.all([searchParams, getCatalogFacets()]);
  const filters = parseFilters(params, facets);
  const result = await getCatalog(filters);
  return <Catalog filters={{ ...filters, page: result.page }} facets={facets} result={result} />;
}
