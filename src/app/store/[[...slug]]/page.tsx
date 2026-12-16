import { Suspense } from "react";
import type { Metadata } from "next";
import LiveStore from "@/components/store/LiveStore";
import { ThemeProvider } from "@/context/ThemeContext";

export const metadata: Metadata = {
  title: "Store",
  description: "The storefront as a full page, using the theme saved in this browser.",
};

/** The finished store at a real address: /store, /store/shop, /store/product/p1 and so on. */
export default function StorePage() {
  return (
    <ThemeProvider readOnly>
      <Suspense fallback={null}>
        <LiveStore />
      </Suspense>
    </ThemeProvider>
  );
}
