"use client";

import React from "react";
import Sidebar from "../../components/layout/sidebar";
import RoleGate from "../../components/layout/role-gate";
import { useAuth } from "../../context/auth-context";
import { BACKEND_URL } from "@/utils/axios";
import { Bell, Search, ShieldCheck } from "lucide-react";

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-bg-primary flex">
      <RoleGate allowedRoles={["MANAGER", "SYSTEM_OWNER"]}>
        {/* Manager Navigation Sidebar on Left */}
        <Sidebar type="manager" />

        {/* Dynamic page contents section on Right */}
        <div className="flex-1 pl-64 flex flex-col min-h-screen">
          {/* Top Admin Dashboard Header Bar */}
          <header className="h-16 border-b border-border-color bg-bg-secondary/40 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-10 w-full text-left">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-accent-secondary" />
              <span className="text-xs font-semibold text-text-muted uppercase tracking-wider font-mono">
                Storefront Manager Console
              </span>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative p-2 text-text-muted hover:text-text-primary hover:scale-105 transition-all cursor-pointer">
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent-secondary animate-ping"></span>
              </div>

              {/* Profile recap display badge */}
              <div className="flex items-center gap-2 border-l border-border-color pl-4">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl.startsWith("http") ? user.avatarUrl : `${BACKEND_URL}${user.avatarUrl}`}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-border-color"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-accent-secondary/20 text-accent-secondary flex items-center justify-center font-bold text-xs border border-accent-secondary/30">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-semibold text-text-secondary">
                  {user?.name}
                </span>
              </div>
            </div>
          </header>

          {/* Dashboard Children Container */}
          <main className="flex-1 p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </RoleGate>
    </div>
  );
}
