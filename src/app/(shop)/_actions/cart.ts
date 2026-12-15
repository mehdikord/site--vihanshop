"use server";

import { z } from "zod";
import { getCartProducts } from "@/lib/server/catalog";
import type { CartProduct } from "@/lib/types";

const ids = z.array(z.number().int().positive()).max(50);

/** Returns fresh snapshots for the products in a visitor's cart. */
export async function syncCartAction(input: number[]): Promise<CartProduct[]> {
  const parsed = ids.safeParse(input);
  if (!parsed.success) return [];
  return getCartProducts(parsed.data);
}
