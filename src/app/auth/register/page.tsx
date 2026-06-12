"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "../../../context/auth-context";
import { useRouter } from "next/navigation";
import Card from "../../../components/ui/card";
import Button from "../../../components/ui/button";
import Input from "../../../components/ui/input";
import Navbar from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import { useForm } from "react-hook-form";
import { ShieldCheck, Mail, Key, User, Camera, ArrowLeft } from "lucide-react";

interface RegisterFormInputs {
  name: string;
  email: string;
  password: string;
}

export default function Register() {
  const { register: registerUser } = useAuth();
  const router = useRouter();

  // Form states using react-hook-form
  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [isPending, setIsPending] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: RegisterFormInputs) => {
    setIsPending(true);
    setFormError("");
    setFormSuccess("");

    try {
      const formData = new FormData();
      formData.append("name", data.name.trim());
      formData.append("email", data.email.trim().toLowerCase());
      formData.append("password", data.password);
      if (avatar) {
        formData.append("avatar", avatar);
      }

      await registerUser(formData);
      setFormSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/auth/login");
      }, 1500);
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Registration failed. Email may already be in use.");
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />

      <main className="mx-auto max-w-md px-4 py-12 flex-1 flex flex-col justify-center items-center text-center w-full">
        {/* Back link */}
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
              Create an account to browse deals and apply coupons.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            {/* Avatar picker circle */}
            <div className="flex flex-col items-center gap-2 mb-4 shrink-0">
              <div className="relative group">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="preview"
                    className="w-16 h-16 rounded-full object-cover border border-border-color"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-bg-tertiary border border-border-color flex items-center justify-center text-text-muted group-hover:text-accent-primary transition-all duration-150">
                    <User size={24} />
                  </div>
                )}
                <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all">
                  <Camera size={14} className="text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              </div>
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">
                Upload Avatar (Optional)
              </span>
            </div>

            <Input
              label="Full Name *"
              placeholder="e.g. John Doe"
              error={errors.name?.message}
              leftIcon={<User size={16} />}
              {...registerField("name", { required: "Full name is required" })}
            />

            <Input
              label="Email Address *"
              type="email"
              placeholder="e.g. john@example.com"
              error={errors.email?.message}
              leftIcon={<Mail size={16} />}
              {...registerField("email", {
                required: "Email address is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Please enter a valid email address",
                },
              })}
            />

            <Input
              label="Password *"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              leftIcon={<Key size={16} />}
              helperText="Must be at least 6 characters"
              {...registerField("password", {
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
              className="w-full rounded-full shadow-lg font-bold"
            >
              Register Account
            </Button>
          </form>

          <div className="mt-8 text-center text-xs text-text-muted">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-accent-primary font-bold hover:underline">
              Log In Here
            </Link>
          </div>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

