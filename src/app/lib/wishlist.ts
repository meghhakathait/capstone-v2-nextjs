import { db } from "@/prisma/db";
// interface CartItem {
//   quantity: number;
//   product: { price: number };
// }


//login user ka whishlist get kr liya if agr existing nhi hai to hum create kr rhe hai to be in the safe side
export async function getOrCreateWishlist(userId: number) {
  const existing = await db.orm.public.Wishlist.first({ userId });
  if (existing) return existing;
  return db.orm.public.Wishlist.create({ userId });
}

//Total number of items in the cart for the header badge. we want in all page (global)
export async function getCartCount(userId: number): Promise<number> {
  const wishlist = await db.orm.public.Wishlist.first({ userId });
  //first means obj ki form mai ayega nd cart.id (Aap direct use kar sakte hain) vrna database aapko ek list (array) deta hai, bhale hi usme sirf ek hi item kyun na ho.
  if (!wishlist) return 0;
  const { total } = await db.orm.public.WishlistItem.where({
    wishlistId: wishlist.id,
  }).aggregate((agg) => ({ total: agg.count() }));
  return total ?? 0;
}

//Fetches user's Cart Items
export async function getWishlistItems(userId: number) {
  const wishlist = await getOrCreateWishlist(userId);
  const items = await db.orm.public.WishlistItem.include("product")
    .where({
      wishlistId: wishlist.id,
    })
    .orderBy((i) => i.id.asc())
    .all();

  return { wishlist, items };
}

// export function calculateTotal(
//   // items: {
//   //   quantity: number;
//   //   product: { price: number };
//   // }[],
//   items: CartItem[],
// ): number {
//   return items.reduce(
//     (sum, item) => sum + item.product.price * item.quantity,
//     0,
//   );
// }
