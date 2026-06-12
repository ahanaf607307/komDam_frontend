import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "komDam | Smart E-Commerce & Deals Platform",
  description: "Shop smarter, compare prices, and explore hot discounts on komDam. Exclusive coupons, multiple variants, and fast checkouts.",
  keywords: ["komDam", "e-commerce", "cheap price", "discounts", "online shopping", "smart cart", "deals"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
