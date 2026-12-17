type Category = { id: number; name: string; parentId: number | null };
export type CategoryOption = { id: number; name: string; depth: number };

// The database already orders siblings by sortOrder, then id.
export function categoryTree(categories: Category[]): CategoryOption[] {
  const children = new Map<number | null, Category[]>();
  for (const category of categories) {
    const group = children.get(category.parentId) ?? [];
    group.push(category);
    children.set(category.parentId, group);
  }

  const result: CategoryOption[] = [];
  const seen = new Set<number>();
  function visit({ id, name }: Category, depth: number) {
    if (seen.has(id)) return;
    seen.add(id);
    result.push({ id, name, depth });
    for (const child of children.get(id) ?? []) visit(child, depth + 1);
  }

  for (const root of children.get(null) ?? []) visit(root, 0);
  // Keep orphaned or cyclic records visible so an admin can repair them.
  for (const category of categories) if (!seen.has(category.id)) visit(category, 0);
  return result;
}
