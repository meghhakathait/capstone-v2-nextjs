import { db } from "@/prisma/db";
import { requireAuth } from "../../lib/session";
import { notFound } from "next/navigation";
import { formatPrice } from "@/app/lib/format";
import { cancelOrder } from "../action";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import Link from "next/link";

//bcoz hrr order ka diff id hogi nd multiple orders ho skte hai
export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const order = await db.orm.public.Order.where({ id: Number(id) }).first();
  if (!order || order.userId !== user.id) {
    notFound();
  }

  // only user nd admin see the order details
  const isOwner = order?.userId === user.id;
  const isAdmin = user.role === "ADMIN"; // can do it on admin page also
  if (!order || !isOwner || !isAdmin) {
    notFound();
  }

  const items = await db.orm.public.OrderItem.include("product")
    .where({
      orderId: order.id,
    })
    .orderBy((i) => i.id.asc())
    .all();

  return (
    <div className="p-6 max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Order #{order.id}</h1>
      <p className="text-sm text-gray-300 flex">
        Placed on {order.createdAt} -
        <OrderStatusBadge status={order.status} />
      </p>

      <p>
        Payment:{" "}
        {order.paymentMethod === "ONLINE"
          ? "Online (UPI/Card)"
          : "Cash on Delivery"}
      </p>

      {isOwner &&
        order.paymentMethod === "ONLINE" &&
        order.status === "PENDING" && (
          <Link href={`/orders/${order.id}/pay`}>Pay Now</Link>
        )}
      {order.razorpayPaymentId && <p>Payment Id: {order.razorpayPaymentId}</p>}

      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id} className="flex justify-between">
            <span>
              {item.product.name} x {item.quantity}
            </span>
            <span>{formatPrice(item.price * item.quantity)}</span>
            {/* price humne alg se order mai likha bcoz hum product.price se bhi show kr skte the but price to product k chnge hote rehte hai nd humne to vhi same price dikhana that's why */}
          </li>
        ))}
      </ul>
      <p className="font-semibold">Total:{formatPrice(order.total)}</p>
      <div>
        <h2 className="font-semibold">Delivering To</h2>
        <p>{order.addressText}</p>
      </div>

      {order.userId === user.id && order.status === "PENDING" && (
        <form action={cancelOrder.bind(null, order.id)}>
          <button type="submit">Cancel this order</button>
        </form>
      )}
    </div>
  );
}
