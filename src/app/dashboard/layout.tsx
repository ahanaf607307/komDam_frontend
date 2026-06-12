"use client";

import React from "react";
import Navbar from "../../components/layout/navbar";
import Footer from "../../components/layout/footer";
import Link from "next/link";
import { usePathname } from "next/navigation";
import RoleGate from "../../components/layout/role-gate";
import { User, MapPin, ClipboardList, Settings, Store, Heart } from "lucide-react";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Links specific to the Customer dashboard panel
  const navLinks = [
    { name: "Overview", href: "/dashboard", icon: Store },
    { name: "Order History", href: "/dashboard/orders", icon: ClipboardList },
    { name: "My Wishlist", href: "/dashboard/wishlist", icon: Heart },
    { name: "Address Book", href: "/dashboard/addresses", icon: MapPin },
    { name: "Profile Settings", href: "/dashboard/profile", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />

      <RoleGate allowedRoles={["CUSTOMER"]}>
        <div className="w-full max-w-[1920px] mx-auto px-4 py-8 sm:px-10 lg:px-16 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
            
            {/* Sidebar navigation column */}
            <aside className="md:col-span-1 glass p-4 border border-border-color rounded-xl flex flex-col gap-2 bg-bg-secondary/60">
              <h2 className="text-[10px] uppercase font-extrabold tracking-widest text-text-muted px-3 mb-2">
                Personal Account
              </h2>
              
              <nav className="flex flex-col gap-1 w-full text-left">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  const LinkIcon = link.icon;
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-semibold transition-all group ${
                        isActive
                          ? "bg-accent-primary/10 text-accent-primary border-l-2 border-accent-primary pl-2.5"
                          : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary/40"
                      }`}
                    >
                      <LinkIcon size={14} className={isActive ? "text-accent-primary" : "text-text-muted group-hover:text-text-primary"} />
                      {link.name}
                    </Link>
                  );
                })}
              </nav>
            </aside>

            {/* Main content page area column */}
            <main className="md:col-span-3 min-h-[60vh] flex flex-col">
              {children}
            </main>

          </div>
        </div>
      </RoleGate>

      <Footer />
    </div>
  );
}
