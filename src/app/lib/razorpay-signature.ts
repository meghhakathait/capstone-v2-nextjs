import crypto from "crypto";
import { buffer } from "stream/consumers";

export function toPaise(rupees: number): number {
  return Math.round(rupees * 100); //razorpay amount is in paisa so we need to multiply by 100
}

//hex code check krne just ki kuch glt to nhi ara
function safeEqualHex(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, "hex");
  const bufferB = Buffer.from(b, "hex");
  return (
    bufferA.length === bufferB.length &&
    crypto.timingSafeEqual(bufferA, bufferB)
  );
}

//payment razorpay se hokr ayi hai ya nhi
//payment checkout- payment krne k baad info jo ayegi successfull etc...
//webhook- razorpay pr req gyi but bank ki side se time lgra hai ..kis time pr subscription hua kb payment hui . razorpay pr kuch bhi update hota hai payment se related ..ki payment failed ,pending, ye sari info razorpay sehi aari hai ya nhi glt to nhi isliye varify kr rhe hai

//sahi api k sath payment confirm hui hai ki nhi
export function verifyPaymentSignature(
  keySecret: string,
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string,
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  return safeEqualHex(signature, expectedSignature);
}

export function verifyWebHookSignature(
  webHookSecret: string,
  rawBody: string,
  signature: string,
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", webHookSecret)
    .update(rawBody)
    .digest("hex");
  return safeEqualHex(signature, expectedSignature);
}

//all info nd all come from razorpay