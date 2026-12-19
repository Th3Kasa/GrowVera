/**
 * The few Stripe.js calls Pay Invoice uses. Stripe requires the script to come from js.stripe.com (never bundled), and
 * each named version pairs with an API version: dahlia matches the installed `stripe` package.
 */
const SRC = "https://js.stripe.com/dahlia/stripe.js";

export type StripeElement = { mount: (el: HTMLElement) => void; destroy: () => void; on: (event: "ready" | "loaderror", handler: () => void) => void };
export type StripeElements = { create: (type: "linkAuthentication" | "payment", options?: Record<string, unknown>) => StripeElement };
type IntentResult = { error?: { type?: string; message?: string }; paymentIntent?: { status: string } };
export type StripeClient = {
  elements: (options: { clientSecret: string; appearance?: Record<string, unknown> }) => StripeElements;
  confirmPayment: (options: { elements: StripeElements; confirmParams: { return_url: string }; redirect: "if_required" }) => Promise<IntentResult>;
  retrievePaymentIntent: (clientSecret: string) => Promise<IntentResult>;
};
type StripeWindow = Window & { Stripe?: (key: string) => StripeClient };

let loading: Promise<void> | null = null;

export async function loadStripe(publishableKey: string): Promise<StripeClient> {
  const w = window as StripeWindow;
  if (!w.Stripe) {
    loading ??= new Promise<void>((resolve, reject) => {
      const tag = document.createElement("script");
      tag.src = SRC;
      tag.onload = () => resolve();
      tag.onerror = () => {
        tag.remove();
        loading = null;
        reject(new Error("Stripe.js did not load"));
      };
      document.head.appendChild(tag);
    });
    await loading;
  }
  if (!w.Stripe) throw new Error("Stripe.js did not start");
  return w.Stripe(publishableKey);
}
