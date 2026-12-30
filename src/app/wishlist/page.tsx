import { db } from "@/prisma/db";
import { requireAuth } from "../lib/session";
import Image from "next/image";
import { clearWishlist, removeFromWishlist } from "./action";
import Link from "next/link";
import RemoveFromWishlist from "@/components/RemoveFromWishlist";
import { getWishlistItems } from "../lib/wishlist";

export default async function WishlistPage() {
  const user = await requireAuth();
  const { items } = await getWishlistItems(user.id);
  console.log(items);

  if (items.length === 0) {
    return (
      <div className="p-4">
        <p>Your Wishlist is empty</p>
        <Link href="/products">Browse Products</Link>
      </div>
    );
  }

  // const total = items.reduce(
  //   (sum, item) => sum + item.product.price * item.quantity,
  //   0,
  // );

  // const total = calculateTotal(items);
  // const hasUnavailable = items.some((item) => !item.product.inStock);

  return (
    <div className="p-6">
      <h1 className="text-lg font-semibold">Your Cart</h1>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex gap-4">
            <div>
              <Image
                src={item.product.imageUrl}
                alt={item.product.name}
                width={200}
                height={200}
              />
              <h3 className="text-2xl font-semibold">{item.product.name}</h3>
              {!item.product.inStock && <p>The item is out of stock</p>}
              {/* <p>
                {item.product.price} x {item.quantity}
              </p> */}
              {/* <div className="flex items-center gap-3">
                <form action={changeQuantity.bind(null, item.id, -1)}>
                  <button>-</button>
                </form>
                <span>{item.quantity}</span>
                <form action={changeQuantity.bind(null, item.id, +1)}>
                  <button disabled={item.quantity >= MAX_QUANTITY}>+</button>
                </form>
              </div> */}
            </div>
            <form action={removeFromWishlist.bind(null, item.id)}>
              <RemoveFromWishlist />
              {/* <button type="submit">Remove</button> */}
            </form>
          </div>
        ))}
      </div>

      <form action={clearWishlist}>
        <button>Clear Wishlist</button>
      </form>
    </div>
  );
}
