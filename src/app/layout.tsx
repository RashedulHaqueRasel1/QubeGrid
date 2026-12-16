import type { Metadata } from "next";
import "./globals.css";
import { FONTS_URL } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "QubeGrid — Theme Customization Interface",
  description: "Customize your ecommerce storefront theme with a live preview.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={FONTS_URL} rel="stylesheet" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
