import React from "react";
import Link from "next/link";
import { Store, Globe, ShieldAlert, CreditCard } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-bg-secondary border-t border-border-color mt-auto text-text-secondary">
      <div className="w-full max-w-[1920px] mx-auto px-4 py-12 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Branding & Intro */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-title text-2xl font-extrabold bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent">
                komDam
              </span>
            </Link>
            <p className="text-xs text-text-muted leading-relaxed max-w-xs">
              Smarter online purchasing, direct comparisons, and dynamic discounts. Get the lowest prices on your favorite commodities, verified by komDam.
            </p>
            <div className="flex items-center gap-3 text-text-muted mt-2">
              <a href="#" className="hover:text-accent-primary transition-all">
                <Globe size={18} />
              </a>
              <a href="#" className="hover:text-accent-primary transition-all">
                <Store size={18} />
              </a>
            </div>
          </div>

          {/* Column 2: Shop & Categories */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider font-title">
              Shop Categories
            </h3>
            <ul className="flex flex-col gap-2 text-xs">
              <li>
                <Link href="/products" className="hover:text-accent-primary transition-all">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?category=electronics" className="hover:text-accent-primary transition-all">
                  Consumer Electronics
                </Link>
              </li>
              <li>
                <Link href="/products?category=fashion" className="hover:text-accent-primary transition-all">
                  Apparel & Fashion
                </Link>
              </li>
              <li>
                <Link href="/products?category=home" className="hover:text-accent-primary transition-all">
                  Home & Living
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Center */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider font-title">
              Customer Center
            </h3>
            <ul className="flex flex-col gap-2 text-xs">
              <li>
                <Link href="/dashboard" className="hover:text-accent-primary transition-all">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-accent-primary transition-all">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/dashboard/orders" className="hover:text-accent-primary transition-all">
                  Order History
                </Link>
              </li>
              <li>
                <Link href="/dashboard/addresses" className="hover:text-accent-primary transition-all">
                  Shipping Addresses
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Platform Security & Payments */}
          <div className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider font-title">
              Verified Checkout
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              We secure your payments with advanced end-to-end encryption. Shop with peace of mind.
            </p>
            <div className="flex items-center gap-3 text-text-muted">
              <div className="flex items-center gap-1 text-[10px] bg-bg-tertiary px-2.5 py-1.5 rounded border border-border-color font-semibold">
                <CreditCard size={12} className="text-accent-primary" /> Stripe
              </div>
              <div className="flex items-center gap-1 text-[10px] bg-bg-tertiary px-2.5 py-1.5 rounded border border-border-color font-semibold">
                <ShieldAlert size={12} className="text-accent-secondary" /> SSLCommerz
              </div>
              <div className="text-[10px] bg-bg-tertiary px-2.5 py-1.5 rounded border border-border-color font-semibold">
                COD
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border-color mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-text-muted gap-4">
          <p>© {currentYear} komDam Platform. All rights reserved. Created with ❤️ by Ahanaf Mubasshir.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-accent-primary transition-all">Terms of Service</a>
            <a href="#" className="hover:text-accent-primary transition-all">Privacy Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
