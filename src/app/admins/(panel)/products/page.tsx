import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Package, Pencil, Plus } from "lucide-react";
import { FilterSelect, SearchBox, TabFilter } from "@/components/admin/controls";
import { Pagination } from "@/components/admin/pagination";
import { Badge, Card, EmptyState, LinkButton, PageHeader, Table, Td, Th, Thumb, Tr } from "@/components/admin/ui";
import type { Prisma } from "@/generated/prisma/client";
import { faRelative, formatNumber, toFa } from "@/lib/format";
import { isSampleSku, nonSampleProduct, SAMPLE_SKU_PREFIX } from "@/lib/sample-product";
import { productImageUrl } from "@/lib/media";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { idParam, oneOf, pageOf, param, searchText, type SearchParams } from "@/lib/server/list-params";
import { getSettings } from "@/lib/server/settings";
import { loadCategoryOptions } from "./form-data";
import { ProductRowActions } from "./row-actions";

export const metadata: Metadata = { title: "محصولات" };
// per-request admin page (session + live data)
export const instant = false;

const PER_PAGE = 20;
const SORTS = ["newest", "updated", "name", "price", "stock", "sold"] as const;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = searchText(params);
  const page = pageOf(params);
  const status = oneOf(param(params, "status"), ["published", "draft"] as const);
  const stock = oneOf(param(params, "stock"), ["out", "low", "in"] as const);
  const flag = oneOf(param(params, "flag"), ["deal", "new", "bestseller", "sample"] as const);
  const sort = oneOf(param(params, "sort"), SORTS) ?? "newest";
  const category = idParam(param(params, "category"));
  const settings = await getSettings();
  const low = settings.shop.lowStockThreshold;

  const where: Prisma.ProductWhereInput = {
    ...(q && { OR: [{ name: { contains: q } }, { sku: { contains: q } }, { slug: { contains: q } }] }),
    ...(status && { status }),
    ...(category && { categoryId: category }),
    ...(stock && { AND: [nonSampleProduct] }),
    ...(stock === "out" && { stock: 0 }),
    ...(stock === "low" && { stock: { gt: 0, lte: low } }),
    ...(stock === "in" && { stock: { gt: 0 } }),
    ...(flag === "sample" && { sku: { startsWith: SAMPLE_SKU_PREFIX } }),
    ...(flag === "deal" && { isDeal: true }),
    ...(flag === "new" && { isNew: true }),
    ...(flag === "bestseller" && { isBestseller: true }),
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput[] = {
    newest: [{ id: "desc" }],
    updated: [{ updatedAt: "desc" }],
    name: [{ name: "asc" }],
    price: [{ finalPrice: "desc" }],
    stock: [{ stock: "asc" }],
    sold: [{ soldCount: "desc" }],
  }[sort] as Prisma.ProductOrderByWithRelationInput[];

  const [rows, total, counts, categories] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        name: true,
        slug: true,
        sku: true,
        price: true,
        discountPercent: true,
        finalPrice: true,
        stock: true,
        soldCount: true,
        status: true,
        isDeal: true,
        isNew: true,
        isBestseller: true,
        updatedAt: true,
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1, select: { media: { select: { path: true } } } },
      },
    }),
    db.product.count({ where }),
    db.product.groupBy({ by: ["status"], _count: { _all: true } }),
    loadCategoryOptions(),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;

  return (
    <>
      <PageHeader
        tour="products"
        title="محصولات"
        description="فهرست همه‌ی محصولات فروشگاه با قیمت، موجودی و وضعیت انتشار."
        actions={
          <LinkButton tour="new-product" href="/admins/products/new">
            <Plus /> محصول جدید
          </LinkButton>
        }
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-border/70 p-4">
          <TabFilter
            tour="products-status"
            param="status"
            options={[
              { value: "", label: "همه", count: countOf("published") + countOf("draft") },
              { value: "published", label: "منتشرشده", count: countOf("published") },
              { value: "draft", label: "پیش‌نویس", count: countOf("draft") },
            ]}
          />
          <span className="flex-1" />
          <FilterSelect tour="products-category" param="category" label="دسته‌بندی" allLabel="همه دسته‌ها" options={categories.map((c) => ({ value: String(c.id), label: c.name }))} />
          <FilterSelect
            tour="products-stock"
            param="stock"
            label="موجودی"
            allLabel="همه موجودی‌ها"
            options={[
              { value: "in", label: "موجود" },
              { value: "low", label: "رو به اتمام" },
              { value: "out", label: "ناموجود" },
            ]}
          />
          <FilterSelect
            tour="products-flag"
            param="flag"
            label="برچسب"
            allLabel="همه برچسب‌ها"
            options={[
              { value: "sample", label: "نمونه" },
              { value: "deal", label: "شگفت‌انگیز" },
              { value: "new", label: "جدید" },
              { value: "bestseller", label: "پرفروش" },
            ]}
          />
          <FilterSelect
            tour="products-sort"
            param="sort"
            label="مرتب‌سازی"
            allLabel="جدیدترین"
            options={[
              { value: "updated", label: "آخرین ویرایش" },
              { value: "name", label: "نام" },
              { value: "price", label: "گران‌ترین" },
              { value: "stock", label: "کمترین موجودی" },
              { value: "sold", label: "پرفروش‌ترین" },
            ]}
          />
          <SearchBox tour="products-search" placeholder="نام، کد کالا یا نامک…" />
        </div>

        {rows.length === 0 ? (
          <EmptyState
            tour="products-empty"
            icon={Package}
            title="محصولی پیدا نشد"
            description={q || status || stock || flag || category ? "فیلترها را تغییر دهید یا جستجوی دیگری انجام دهید." : "اولین محصول فروشگاه را اضافه کنید."}
            action={
              <LinkButton href="/admins/products/new">
                <Plus /> محصول جدید
              </LinkButton>
            }
          />
        ) : (
          <Table className="min-w-[56rem]">
            <thead data-tour="products-list">
              <tr>
                <Th>محصول</Th>
                <Th>دسته‌بندی</Th>
                <Th>قیمت (تومان)</Th>
                <Th className="text-center">موجودی</Th>
                <Th className="text-center">فروش</Th>
                <Th>وضعیت</Th>
                <Th>آخرین ویرایش</Th>
                <Th className="w-28" />
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => (
                <Tr tour={i === 0 ? "product-row" : undefined} key={String(p.id)}>
                  <Td tour={i === 0 ? "product-name" : undefined}>
                    <div className="flex items-center gap-3">
                      <Thumb src={productImageUrl(p.images[0]?.media.path)} />
                      <div className="min-w-0 max-w-72">
                        <Link href={`/admins/products/${p.id}`} className="line-clamp-1 font-extrabold text-ink hover:text-coral">
                          {p.name}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          {isSampleSku(p.sku) && <Badge tone="warning">نمونه</Badge>}
                          {p.sku && <span dir="ltr">{p.sku}</span>}
                          {p.isDeal && <Badge tone="brand">شگفت‌انگیز</Badge>}
                          {p.isNew && <Badge tone="info">جدید</Badge>}
                          {p.isBestseller && <Badge tone="dark">پرفروش</Badge>}
                        </div>
                      </div>
                    </div>
                  </Td>
                  <Td className="text-muted-foreground">{p.category.name}</Td>
                  <Td tour={i === 0 ? "product-price" : undefined}>
                    <span className="font-bold text-ink">{formatNumber(p.finalPrice)}</span>
                    {p.discountPercent > 0 && (
                      <span className="ms-1.5 text-xs text-muted-foreground">
                        <s>{formatNumber(p.price)}</s> <span className="font-bold text-coral">{toFa(p.discountPercent)}٪</span>
                      </span>
                    )}
                  </Td>
                  <Td tour={i === 0 ? "product-stock" : undefined} className="text-center">
                    {isSampleSku(p.sku) ? "—" : p.stock === 0 ? <Badge tone="danger">ناموجود</Badge> : p.stock <= low ? <Badge tone="warning">{toFa(p.stock)}</Badge> : <span className="font-bold">{toFa(p.stock)}</span>}
                  </Td>
                  <Td tour={i === 0 ? "product-sold" : undefined} className="text-center text-muted-foreground">{toFa(p.soldCount)}</Td>
                  <Td tour={i === 0 ? "product-status" : undefined}>
                    <Badge tone={p.status === "published" ? "success" : "neutral"} dot>
                      {p.status === "published" ? "منتشرشده" : "پیش‌نویس"}
                    </Badge>
                  </Td>
                  <Td className="whitespace-nowrap text-xs text-muted-foreground">{faRelative(p.updatedAt)}</Td>
                  <Td tour={i === 0 ? "product-actions" : undefined}>
                    <div className="flex items-center justify-end gap-1">
                      <LinkButton href={`/admins/products/${p.id}`} variant="ghost" size="icon-sm" aria-label={`ویرایش ${p.name}`}>
                        <Pencil />
                      </LinkButton>
                      {p.status === "published" && (
                        <a
                          data-tour={i === 0 ? "product-view" : undefined}
                          href={`/products/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="مشاهده در سایت"
                          title="مشاهده در سایت"
                          className="grid size-8 place-items-center rounded-lg text-ink/60 hover:bg-ink/5 hover:text-ink"
                        >
                          <ExternalLink className="size-4" />
                        </a>
                      )}
                      <ProductRowActions tour={i === 0 ? "product-options" : undefined} id={Number(p.id)} name={p.name} status={p.status} />
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination tour="pagination" basePath="/admins/products" params={params} page={page} perPage={PER_PAGE} total={total} />
      </Card>
    </>
  );
}
