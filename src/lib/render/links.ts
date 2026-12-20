import "server-only";
import { registerChromePatch } from "@/lib/render/chrome";

/**
 * Footer links that leave the storefront domain on live but land on the store's own pages:
 *   https://pepper-bra.myshopify.com/policies/<p>  (Shopify redirects it to wearpepper.com/policies/<p>) -> /policies/<p>
 *   https://wearpepper.gorgias.help/en-US…          (the store's Help Center, embedded in /pages/faq)  -> /pages/faq
 * Kept as they are: social networks, careers (Workable), the Redo returns portal (third-party app).
 */
const patch = (html: string) =>
  html
    .replace(/https:\/\/pepper-bra\.myshopify\.com(\/policies\/[a-z-]+)/g, "$1")
    .replace(/https:\/\/wearpepper\.gorgias\.help\/en-US[^"]*/g, "/pages/faq");

registerChromePatch("footer", patch, "links");
