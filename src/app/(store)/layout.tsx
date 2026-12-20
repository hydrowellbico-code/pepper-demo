import type { Metadata } from "next";
import { platformStubs } from "@/lib/document";
import { capturedPages } from "@/lib/sections";
import { pageTypeFor } from "@/lib/pages";
import { currentPageKey, headStylesheets } from "@/lib/shell";
import { headers } from "next/headers";
import { enterMarketFrom } from "@/lib/market";
import { localizeBodyClass } from "@/lib/render/markets";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Pepper", template: "%s" },
  description: "Pepper – bras and underwear for small chests. Front-end recreation.",
  icons: { icon: "/cdn/shop/files/Pepper_Favicon_v2.jpg" },
};

/**
 * Root layout: <html> + <body class="…"> of the original page. Pages render the whole body content (theme head part,
 * chrome, <main>) through `renderBody()` (src/lib/shell.ts) inside one RawHtml.
 * The page's original head stylesheets are also linked here, in the real <head>, so they block rendering like on the
 * original (theme scripts that measure layout at init see the final layout). The same links stay at their original
 * place in the body copy, so the cascade order is unchanged.
 */
export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const key = await currentPageKey();
  enterMarketFrom(await headers()); // MARKETS: body class `country-<CC>` of the visitor's market
  const bodyClass = localizeBodyClass(capturedPages[key]?.bodyClass || `template-${pageTypeFor(key).replace("/", "-")}`);
  return (
    <html lang="en" className="no-js" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: platformStubs }} />
        {headStylesheets(key).map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body className={bodyClass} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
