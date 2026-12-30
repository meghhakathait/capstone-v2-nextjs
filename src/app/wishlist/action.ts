"use server";

import { db } from "@/prisma/db";
import { requireAuth } from "../lib/session";
import { revalidatePath } from "next/cache";
import { getOrCreateWishlist } from "../lib/wishlist";

export async function addToWishlist(productId: number) {
  // product id humko milri hai click krne pr already
  const user = await requireAuth();

  const product = await db.orm.public.Product.first({ id: productId });

  if (!product || !product.inStock) return;

  const wishlist = await getOrCreateWishlist(user.id); // get user's wishlist

  console.log(wishlist);
  await db.transaction(async (tx) => {
    //multiple kaam single query se krna hai then we use transaction
    //first we run get request
    const existing = await tx.orm.public.WishlistItem.where({
      //check product phle se to nhi hai
      wishlistId: wishlist.id,
      productId,
    }).first();

    console.log(existing);
    if (!existing) {
      await db.orm.public.WishlistItem.create({
        wishlistId: wishlist.id,
        productId,
      }); //if not existing ? data added to wishlist
    }
  });
  revalidatePath("/", "layout"); // to refresh the page
}

export async function removeFromWishlist(wishlistItemId: number) {
  const user = await requireAuth();
  const wishlist = await getOrCreateWishlist(user.id);

  await db.orm.public.WishlistItem.where({
    id: wishlistItemId,
    wishlistId: wishlist.id,
  }).delete();
  revalidatePath("/", "layout");
}

export async function clearWishlist() {
  //user ara hai then user se uska cart ara hai nd
  const user = await requireAuth();
  const wishlist = await getOrCreateWishlist(user.id);
  await db.orm.public.WishlistItem.where({
    wishlistId: wishlist.id,
  }).deleteAndCount();
  revalidatePath("/", "layout");
}
