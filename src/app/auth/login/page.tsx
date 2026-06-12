"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useAuth } from "../../../context/auth-context";
import { useRouter, useSearchParams } from "next/navigation";
import Card from "../../../components/ui/card";
import Button from "../../../components/ui/button";
import Input from "../../../components/ui/input";
import Badge from "../../../components/ui/badge";
import Navbar from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import { useForm } from "react-hook-form";
import { ShieldCheck, Mail, Key, LogIn, ArrowLeft, Terminal } from "lucide-react";

interface LoginFormInputs {
  email: string;
  password: string;
}

function LoginContent() {
  const { login, isAuthenticated, user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Retrieve redirect parameter or fallback to dashboard/home
  const redirectPath = searchParams.get("redirect") || "/";

  // React Hook Form initialization
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [isPending, setIsPending] = useState(false);

  // If already logged in, redirect away
  useEffect(() => {
    if (isAuthenticated && user) {
      if (redirectPath === "/" || redirectPath === "") {
        const destMap = {
          SYSTEM_OWNER: "/system-owner",
          MANAGER: "/manager",
          CUSTOMER: "/"
        };
        router.push(destMap[user.role] || "/");
      } else {
        router.push(redirectPath);
      }
    }
  }, [isAuthenticated, user, router, redirectPath]);

  const onSubmit = async (data: LoginFormInputs) => {
    setIsPending(true);
    setFormError("");
    setFormSuccess("");

    try {
      await login(data.email.trim(), data.password);
      setFormSuccess("Authentication successful! Loading console...");
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Invalid email or password. Please verify credentials.");
    } finally {
      setIsPending(false);
    }
  };

  // Developer quick-login presets (extremely helpful for developers/reviewers!)
  const applyPreset = (presetEmail: string) => {
    setValue("email", presetEmail);
    setValue("password", "123456"); // Using seeded password
    setFormError("");
  };

  return (
    <main className="mx-auto max-w-md px-4 py-16 flex-1 flex flex-col justify-center items-center text-center">
      {/* Brand Backlink */}
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-text-secondary hover:text-accent-primary transition-all mb-8">
        <ArrowLeft size={12} /> Back to Storefront
      </Link>

      <Card hoverGlow={false} className="p-8 border border-border-color rounded-2xl w-full max-w-sm relative overflow-hidden bg-bg-secondary/70">
        <div className="absolute top-0 inset-x-0 h-1.5 gradient-bg"></div>

        <div className="flex flex-col items-center mb-8">
          <span className="font-title text-3xl font-extrabold bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent">
            komDam
          </span>
          <p className="text-xs text-text-muted mt-1 leading-relaxed">
            Enter credentials to synchronize session.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
          <Input
            label="Email Address"
            type="email"
            placeholder="e.g. customer@komdam.com"
            error={errors.email?.message}
            leftIcon={<Mail size={16} />}
            {...register("email", {
              required: "Email address is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Please enter a valid email address",
              },
            })}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            leftIcon={<Key size={16} />}
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
          />

          {formError && (
            <p className="text-[11px] font-bold text-accent-danger bg-accent-danger/5 border border-accent-danger/15 px-3 py-2 rounded text-left">
              ⚠️ {formError}
            </p>
          )}

          {formSuccess && (
            <p className="text-[11px] font-bold text-accent-success bg-accent-success/5 border border-accent-success/15 px-3 py-2 rounded text-left animate-pulse">
              ✓ {formSuccess}
            </p>
          )}

          <Button
            type="submit"
            disabled={isPending}
            isLoading={isPending}
            variant="primary"
            size="md"
            leftIcon={<LogIn size={16} />}
            className="w-full rounded-full shadow-lg font-bold"
          >
            Authenticate Session
          </Button>
        </form>

        {/* Developer Testing Presets Card */}
        <div className="border-t border-border-color/60 mt-8 pt-6 space-y-3 text-left">
          <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider flex items-center gap-1">
            <Terminal size={12} className="text-accent-secondary" /> Developer Login Presets
          </span>
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => applyPreset("user1@test.com")}
              className="px-3 py-2 bg-bg-tertiary/60 border border-border-color hover:border-accent-primary hover:text-accent-primary rounded-md text-[10px] font-bold transition-all text-left flex justify-between items-center"
            >
              <span>Customer One</span>
              <Badge variant="primary" className="scale-75">Customer</Badge>
            </button>
            <button
              onClick={() => applyPreset("user2@test.com")}
              className="px-3 py-2 bg-bg-tertiary/60 border border-border-color hover:border-accent-primary hover:text-accent-primary rounded-md text-[10px] font-bold transition-all text-left flex justify-between items-center"
            >
              <span>Customer Two</span>
              <Badge variant="primary" className="scale-75">Customer</Badge>
            </button>
            <button
              onClick={() => applyPreset("manager@test.com")}
              className="px-3 py-2 bg-bg-tertiary/60 border border-border-color hover:border-accent-secondary hover:text-accent-secondary rounded-md text-[10px] font-bold transition-all text-left flex justify-between items-center"
            >
              <span>Platform Manager</span>
              <Badge variant="secondary" className="scale-75">Manager</Badge>
            </button>
            <button
              onClick={() => applyPreset("system@test.com")}
              className="px-3 py-2 bg-bg-tertiary/60 border border-border-color hover:border-accent-success hover:text-accent-success rounded-md text-[10px] font-bold transition-all text-left flex justify-between items-center"
            >
              <span>System Owner</span>
              <Badge variant="success" className="scale-75">Owner</Badge>
            </button>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-text-muted">
          Don't have an account?{" "}
          <Link href="/auth/register" className="text-accent-primary font-bold hover:underline">
            Register Here
          </Link>
        </div>
      </Card>
    </main>
  );
}

export default function Login() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Suspense fallback={
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-bg-primary z-50">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-t-accent-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
        </div>
      }>
        <Navbar />
        <LoginContent />
        <Footer />
      </Suspense>
    </div>
  );
}
