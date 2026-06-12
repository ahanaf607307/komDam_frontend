"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../../context/auth-context";
import { api, BACKEND_URL } from "../../../utils/axios";
import Card from "../../../components/ui/card";
import Button from "../../../components/ui/button";
import Input from "../../../components/ui/input";
import Badge from "../../../components/ui/badge";
import { useForm } from "react-hook-form";
import { Settings, User, Key, Camera, ShieldCheck, Mail } from "lucide-react";

interface ProfileFormInputs {
  name: string;
}

interface PasswordFormInputs {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function CustomerProfile() {
  const { user, updateProfile, uploadAvatar } = useAuth();

  // 1. React Hook Form for Profile Info
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmitForm,
    formState: { errors: profileErrors },
    reset: resetProfile,
  } = useForm<ProfileFormInputs>({
    defaultValues: {
      name: user?.name || "",
    },
  });

  // Keep name in sync with loaded auth session
  useEffect(() => {
    if (user) {
      resetProfile({
        name: user.name,
      });
    }
  }, [user, resetProfile]);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  // Avatar states
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  // 2. React Hook Form for Password Security
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmitForm,
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch,
  } = useForm<PasswordFormInputs>({
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Handle Profile Submission
  const onProfileSubmit = async (data: ProfileFormInputs) => {
    if (!data.name.trim()) return;

    setProfileSaving(true);
    setProfileSuccess("");
    setProfileError("");

    try {
      const formData = new FormData();
      formData.append("name", data.name.trim());
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      await updateProfile(formData);
      setProfileSuccess("Personal details successfully updated!");
      setAvatarFile(null);
    } catch (err: any) {
      setProfileError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  // Handle Instant Avatar File Uploads
  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarUploading(true);
    setProfileSuccess("");
    setProfileError("");

    try {
      await uploadAvatar(file);
      setProfileSuccess("Avatar uploaded successfully!");
    } catch (err: any) {
      setProfileError(err.response?.data?.message || "Failed to upload avatar.");
    } finally {
      setAvatarUploading(false);
    }
  };

  // Handle Password Submission
  const onPasswordSubmit = async (data: PasswordFormInputs) => {
    setPasswordError("");
    setPasswordSuccess("");
    setPasswordSaving(true);

    try {
      await api.post("/auth/change-password", {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });
      setPasswordSuccess("Password changed successfully!");
      resetPassword();
    } catch (err: any) {
      setPasswordError(err.response?.data?.message || "Failed to change password. Make sure old password is correct.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const avatarUrlSource = user?.avatarUrl
    ? (user.avatarUrl.startsWith("http") ? user.avatarUrl : `${BACKEND_URL}${user.avatarUrl}`)
    : null;

  return (
    <div className="space-y-8 text-left animate-slide-up">
      <div className="flex items-center gap-2 border-b border-border-color pb-4 mb-4">
        <Settings size={22} className="text-accent-primary" />
        <h1 className="text-xl font-bold font-title">Profile & Security Settings</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Avatar & Basic Information Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color space-y-6">
            <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2">
              <User size={16} /> Personal Information
            </h3>

            <form onSubmit={handleProfileSubmitForm(onProfileSubmit)} className="space-y-6 text-xs font-semibold">
              {/* Avatar Selector and pulser */}
              <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-bg-tertiary/40 border border-border-color rounded-xl">
                <div className="relative group shrink-0">
                  {avatarUrlSource ? (
                    <img
                      src={avatarUrlSource}
                      alt={user?.name}
                      className="w-20 h-20 rounded-full object-cover border border-border-color shadow-lg"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-accent-secondary/20 text-accent-secondary border border-accent-secondary/30 flex items-center justify-center font-bold text-3xl">
                      {user?.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <label className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-150">
                    <Camera size={18} className="text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                      disabled={avatarUploading}
                    />
                  </label>
                </div>

                <div className="text-center sm:text-left space-y-1">
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Avatar Image</span>
                  <p className="text-xs text-text-secondary leading-relaxed max-w-xs">
                    Click on the circle to upload a custom JPG or PNG file. Capped at 2MB.
                  </p>
                  {avatarUploading && (
                    <span className="text-[10px] font-bold text-accent-primary animate-pulse">Uploading file...</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Account Name"
                  placeholder="e.g. John Doe"
                  error={profileErrors.name?.message}
                  leftIcon={<User size={16} />}
                  {...registerProfile("name", { required: "Account name is required" })}
                />
                
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-semibold text-text-secondary tracking-wide">
                    Email Address (Registered)
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-text-muted select-none pointer-events-none">
                      <Mail size={16} />
                    </span>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ""}
                      className="w-full bg-bg-tertiary/40 border border-border-color/60 text-text-muted rounded-md pl-11 pr-4 py-3 text-sm cursor-not-allowed select-none"
                    />
                  </div>
                  <p className="text-[9px] text-text-muted">
                    Contact administration to alter registered email records.
                  </p>
                </div>
              </div>

              {profileError && (
                <p className="text-[11px] font-bold text-accent-danger bg-accent-danger/5 border border-accent-danger/15 px-3 py-2 rounded">
                  {profileError}
                </p>
              )}

              {profileSuccess && (
                <p className="text-[11px] font-bold text-accent-success bg-accent-success/5 border border-accent-success/15 px-3 py-2 rounded animate-pulse">
                  {profileSuccess}
                </p>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={profileSaving}
                  isLoading={profileSaving}
                  variant="primary"
                  size="sm"
                  className="rounded-full shadow-lg font-bold"
                >
                  Save Information
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Column: Security Passwords Change Form */}
        <div className="lg:col-span-1 space-y-6">
          <Card hoverGlow={false} className="p-6 glass border-border-color space-y-6">
            <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-secondary flex items-center gap-2">
              <Key size={16} /> Change Password
            </h3>

            <form onSubmit={handlePasswordSubmitForm(onPasswordSubmit)} className="space-y-4 text-xs font-semibold">
              <Input
                label="Old Password"
                type="password"
                placeholder="••••••••"
                error={passwordErrors.oldPassword?.message}
                {...registerPassword("oldPassword", { required: "Old password is required" })}
              />
              
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                error={passwordErrors.newPassword?.message}
                helperText="Must be at least 6 characters"
                {...registerPassword("newPassword", {
                  required: "New password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                })}
              />

              <Input
                label="Confirm New Password"
                type="password"
                placeholder="••••••••"
                error={passwordErrors.confirmPassword?.message}
                {...registerPassword("confirmPassword", {
                  required: "Please confirm your password",
                  validate: (val) => val === watch("newPassword") || "Passwords do not match. Please verify new entries.",
                })}
              />

              {passwordError && (
                <p className="text-[10px] font-bold text-accent-danger bg-accent-danger/5 border border-accent-danger/15 px-2.5 py-2 rounded">
                  {passwordError}
                </p>
              )}

              {passwordSuccess && (
                <p className="text-[10px] font-bold text-accent-success bg-accent-success/5 border border-accent-success/15 px-2.5 py-2 rounded animate-pulse">
                  {passwordSuccess}
                </p>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={passwordSaving}
                  isLoading={passwordSaving}
                  variant="purple"
                  size="sm"
                  className="w-full rounded-full font-bold"
                >
                  Update Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

