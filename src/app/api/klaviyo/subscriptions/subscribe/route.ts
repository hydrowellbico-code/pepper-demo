/**
 * CONTENT: native posts of the theme's Klaviyo sign-up forms (action manage.kmail-lists.com/subscriptions/subscribe,
 * pointed here by public/apps/klaviyo/klaviyo_subscribe.js). Like Klaviyo: 302 to the hosted "You've Been Subscribed"
 * page, or back to the hosted "Newsletter Subscribe" form when the email is missing / invalid. Nothing is stored or
 * sent; the hosted pages are local static copies (scripts/build_klaviyo.py).
 */
const COMPANY = "HDsh8C";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const email = String(form?.get("email") ?? "").trim();
  const list = String(form?.get("g") ?? "");
  const query = `?a=${COMPANY}&g=${encodeURIComponent(list)}`;
  const page = EMAIL.test(email) ? "subscribed" : "subscribe";
  return new Response(null, {
    status: 302,
    headers: { location: `/apps/klaviyo/subscriptions/${page}.html${query}` },
  });
}
