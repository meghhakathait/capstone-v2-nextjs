import "server-only";
import { db } from "@/prisma/db";
import { getRazorpay } from "./razorpay";
import { toPaise } from "./razorpay-signature";
import payments from "razorpay/dist/types/payments";

// orderpay krte time razorpay k pass bhi orderId hogi taki pata lage kis order ka payment ho rha hai
export async function ensureRazorpayOrder(
  orderId: number,
): Promise<string | null> {
  const order = await db.orm.public.Order.where({ id: orderId }).first();

  if (
    !order ||
    order.paymentMethod !== "ONLINE" ||
    order.status !== "PENDING"
  ) {
    return null;
  }

  //now if order's cancel after going to razorpay then we need to create new order in razorpay so that user can pay again
  if (order.razorpayOrderId) {
    return order.razorpayOrderId;
  }

  //always pick payment amount from database
  const created = await getRazorpay().orders.create({
    amount: toPaise(order.total),
    currency: "INR",
    receipt: `order_${order.id}`,
    notes: { orderId: String(order.id) },
  });

  await db.orm.public.Order.where({ id: order.id }).update({
    razorpayOrderId: created.id,
  });
  return created.id;
}

export async function markOrderAsPaid(
  razorpayOrderId: string,
  razorpayPaymentId: string,
) {
  return db.orm.public.Order.where({
    razorpayOrderId,
    status: "PENDING",
  }).update({ status: "PAID", razorpayPaymentId });
}

//check if the payment is captured in razorpay and update the order status accordingly
export async function syncPaymentStatus(orderId: number): Promise<boolean> {
  const order = await db.orm.public.Order.where({ id: orderId }).first();
  if (!order || !order.razorpayOrderId) return false;
  if (order.status === "PAID") return true;
  if (order.status !== "PENDING") return false;

  const result = await getRazorpay().orders.fetchPayments(
    order.razorpayOrderId,
  );
  const captured = result.items.find(
    (payment) => payment.status === "captured",
  );
  console.log(
    "Captured payment:",
    captured,
    "for order: ",
    order.razorpayOrderId,
  );

  if (!captured) return false;

  await markOrderAsPaid(order.razorpayOrderId, captured.id);
  return true;
}
