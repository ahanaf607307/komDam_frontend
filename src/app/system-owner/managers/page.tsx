"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { api, BACKEND_URL } from "@/utils/axios";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import Input from "@/components/ui/input";
import Skeleton from "@/components/ui/skeleton";
import { 
  Users, UserCheck, Plus, X, ShieldAlert, 
  Mail, Briefcase, Lock, ClipboardList, Calendar, Trash2
} from "lucide-react";

interface ManagerOnboardInputs {
  name: string;
  email: string;
  password: string;
  department: string;
}

export default function RecruitManagers() {
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);

  // 1. Fetch recruited managers list
  const { data: managers, isLoading } = useQuery({
    queryKey: ["system-owner-managers"],
    queryFn: async () => {
      const res = await api.get("/system-owner/managers");
      return res.data.data;
    }
  });

  // 2. Form Setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ManagerOnboardInputs>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      department: "Operations",
    }
  });

  // 3. Onboard Manager Mutation
  const onboardManagerMutation = useMutation({
    mutationFn: async (data: ManagerOnboardInputs) => {
      const res = await api.post("/system-owner/managers", data);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["system-owner-managers"] });
      reset();
      setShowAddForm(false);
      toast.success("Manager account onboarded successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to onboard manager.");
    }
  });

  // 4. Toggle User Block Status Mutation
  const toggleBlockMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await api.patch(`/system-owner/users/toggle-block/${userId}`);
      return res.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["system-owner-managers"] });
      toast.success(`Account status updated!`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update block status.");
    }
  });

  const onSubmit = (data: ManagerOnboardInputs) => {
    onboardManagerMutation.mutate(data);
  };

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Recruit & Manage Managers
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Deploy operational department managers, manage active states, and monitor onboarding logs.
          </p>
        </div>

        <Button
          onClick={() => {
            setShowAddForm(!showAddForm);
            reset();
          }}
          variant={showAddForm ? "secondary" : "primary"}
          size="sm"
          leftIcon={showAddForm ? <X size={16} /> : <Plus size={16} />}
          className="rounded-full shadow-lg"
        >
          {showAddForm ? "Cancel Deployment" : "Deploy Manager"}
        </Button>
      </div>

      {/* Deploy Manager Form Card */}
      {showAddForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary/40 border-border-color max-w-2xl animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary flex items-center gap-2 mb-6">
            <UserCheck size={18} /> Recruit New Manager Account
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                placeholder="e.g. Al-Amin"
                error={errors.name?.message}
                {...register("name", { required: "Name is required" })}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="e.g. manager@komdam.com"
                error={errors.email?.message}
                leftIcon={<Mail size={16} />}
                {...register("email", { 
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address"
                  }
                })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Temporary Password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                leftIcon={<Lock size={16} />}
                {...register("password", { 
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters"
                  }
                })}
              />

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold text-text-secondary tracking-wide">
                  Allotted Department
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-text-muted select-none pointer-events-none">
                    <Briefcase size={16} />
                  </span>
                  <select
                    {...register("department", { required: "Department is required" })}
                    className="w-full bg-bg-input border border-border-color text-text-primary rounded-md pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-accent-primary cursor-pointer"
                  >
                    <option value="Operations">Operations</option>
                    <option value="Catalog">Catalog Management</option>
                    <option value="Inventory">Warehouse Stocking</option>
                    <option value="Discounts">Sale Campaigns</option>
                    <option value="Orders">Dispatch Fulfillment</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  reset();
                }}
                variant="secondary"
                size="sm"
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={onboardManagerMutation.isPending}
                isLoading={onboardManagerMutation.isPending}
                variant="primary"
                size="sm"
                className="rounded-full font-bold shadow-lg"
              >
                Onboard Manager
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Managers Table Registry */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <Users size={18} className="text-accent-secondary" /> Recruited Managers Registry
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !managers || managers.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            No manager accounts onboarded yet. Click "Deploy Manager" above to recruit one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Manager Name</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Account Status</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {managers.map((item: any) => {
                  const mUser = item.user;
                  const isBlocked = mUser?.isBlocked || false;
                  
                  return (
                    <tr key={item.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td className="py-3.5 px-4 font-bold text-text-primary">
                        {mUser?.name || "N/A"}
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary tracking-mono font-medium">
                        {mUser?.email || "N/A"}
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary">
                        <Badge variant="info" className="capitalize">
                          {item.department}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={isBlocked ? "danger" : "success"}>
                          {isBlocked ? "Suspended" : "Active"}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-medium">
                        {mUser?.createdAt ? new Date(mUser.createdAt).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          onClick={() => {
                            if (mUser?.id) {
                              toast((t) => (
                                <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
                                  <p className="font-semibold text-text-primary">
                                    Are you sure you want to {isBlocked ? "unblock" : "block"} manager <span className="text-accent-primary font-bold">{mUser?.name}</span>?
                                  </p>
                                  <div className="flex justify-end gap-2 mt-1">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="!py-1 !px-2.5 !text-[10px] rounded-full"
                                      onClick={() => toast.dismiss(t.id)}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant={isBlocked ? "primary" : "danger"}
                                      className="!py-1 !px-2.5 !text-[10px] rounded-full font-bold"
                                      onClick={() => {
                                        toast.dismiss(t.id);
                                        toggleBlockMutation.mutate(mUser.id);
                                      }}
                                    >
                                      Confirm
                                    </Button>
                                  </div>
                                </div>
                              ), {
                                duration: 8000,
                                position: "top-center",
                                style: {
                                  background: "#14161b",
                                  border: "1px solid rgba(255, 255, 255, 0.08)",
                                  padding: "12px",
                                  color: "#f8fafc",
                                  borderRadius: "12px",
                                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                                  maxWidth: "350px"
                                }
                              });
                            }
                          }}
                          disabled={toggleBlockMutation.isPending}
                          variant={isBlocked ? "primary" : "danger"}
                          size="sm"
                          className="rounded-full !py-1 !px-2.5"
                        >
                          {isBlocked ? "Unsuspend" : "Suspend"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
