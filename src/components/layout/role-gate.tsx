"use client";

import React, { useEffect } from "react";
import { useAuth } from "../../context/auth-context";
import { useRouter, usePathname } from "next/navigation";
import { ShieldAlert, LogIn, ArrowLeft } from "lucide-react";

interface RoleGateProps {
  children: React.ReactNode;
  allowedRoles?: Array<"SYSTEM_OWNER" | "MANAGER" | "CUSTOMER">;
}

export default function RoleGate({ children, allowedRoles }: RoleGateProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirect to login with original destination path as query parameter
      router.push(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  // 1. Loading State: Full screen glassmorphic loading spinner
  if (isLoading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-bg-primary z-50">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-t-accent-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-4 border-r-accent-secondary border-t-transparent border-b-transparent border-l-transparent animate-spin [animation-duration:1.5s]"></div>
        </div>
        <p className="mt-6 text-text-secondary font-title font-medium animate-pulse tracking-wide">
          Securing session...
        </p>
      </div>
    );
  }

  // 2. Unauthenticated State: Don't render anything while redirecting in useEffect
  if (!isAuthenticated) {
    return null;
  }

  // 3. Unauthorized Role State: Show premium Obsidian glassmorphic 403 page
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-primary">
        <div className="glass max-w-md w-full p-8 rounded-lg text-center flex flex-col items-center border border-border-color hover:border-accent-danger/30 transition-all duration-300">
          <div className="w-16 h-16 rounded-full bg-accent-danger/10 flex items-center justify-center mb-6 text-accent-danger animate-bounce">
            <ShieldAlert size={36} />
          </div>
          
          <h1 className="text-2xl font-bold text-text-primary mb-3 tracking-tight font-title">
            Access Denied (403)
          </h1>
          
          <p className="text-text-secondary text-sm mb-8 leading-relaxed">
            Your current account role <span className="text-accent-danger font-semibold bg-accent-danger/5 px-2 py-0.5 rounded border border-accent-danger/10">{user.role}</span> does not have authorization to view this resource.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button
              onClick={() => router.push("/")}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-bg-tertiary text-text-primary border border-border-color rounded-md hover:bg-bg-input hover:border-text-muted transition-all font-medium text-sm"
            >
              <ArrowLeft size={16} /> Storefront
            </button>
            <button
              onClick={() => router.push("/auth/login")}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-accent-secondary hover:bg-accent-secondary-hover text-text-primary rounded-md transition-all font-medium text-sm shadow-md hover:shadow-purple-500/20"
            >
              <LogIn size={16} /> Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Authorized State: Render the protected dashboard/page contents
  return <>{children}</>;
}
