// whenever we use 3rd party lib we make api key nd secret key taki hame pata chle kon use kr rha hai or kaha se use kr rha
import "server-only";
import Razorpay from "razorpay";

export function getRazorpay(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay keys are missing");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}
