import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CommandSearch } from "@/components/search/command-search";
import { QuickViewModal } from "@/components/product/quick-view-modal";

export const metadata: Metadata = {
  title: {
    default: "Ecart — Enterprise Commerce & Flagship Lifestyle",
    template: "%s | Ecart",
  },
  description:
    "Discover flagship smartphones, studio audio, precision smartwatches, sneakers, and contemporary apparel with express global shipping and 2-year Ecart Care.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <CommandSearch />
          <QuickViewModal />
        </Providers>
      </body>
    </html>
  );
}
