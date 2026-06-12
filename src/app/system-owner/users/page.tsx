"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, BACKEND_URL } from "@/utils/axios";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/card";
import Button from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import Skeleton from "@/components/ui/skeleton";
import { 
  Users, Search, ShieldCheck, ShieldAlert,
  Mail, Calendar, RefreshCw, CheckCircle, AlertTriangle
} from "lucide-react";

export default function UsersDirectory() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

  // 1. Query for customer users
  const { data: users, isLoading, refetch } = useQuery({
    queryKey: ["system-owner-users"],
    queryFn: async () => {
      const res = await api.get("/system-owner/users");
      return res.data.data;
    }
  });

  // 2. Toggle user block mutation
  const toggleBlockMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await api.patch(`/system-owner/users/${userId}/block`);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["system-owner-users"] });
      toast.success("Customer account status updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update customer block status.");
    }
  });

  // 3. Filter users based on search
  const filteredUsers = users?.filter((user: any) => {
    const search = searchTerm.toLowerCase().trim();
    if (!search) return true;
    return (
      user.name?.toLowerCase().includes(search) || 
      user.email?.toLowerCase().includes(search)
    );
  }) || [];

  return (
    <div className="space-y-8 text-left animate-slide-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border-color pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight font-title text-text-primary">
            Customer Directory
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Manage customer access, review status, and toggle active blocks.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="p-2 border border-border-color rounded-md hover:bg-bg-tertiary/40 hover:text-accent-primary transition-all text-text-muted shrink-0"
          title="Refresh Directory"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Search Bar & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="relative md:col-span-3">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search customers by name or email address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-bg-input/60 border border-border-color hover:border-text-muted text-text-primary rounded-md pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-accent-primary transition-all duration-300"
          />
        </div>
        <Card hoverGlow={false} className="p-3.5 bg-bg-secondary/40 border-border-color text-center md:col-span-1">
          <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Total Directory size</span>
          <span className="text-xl font-extrabold text-accent-secondary font-title mt-1 block">
            {filteredUsers.length} consumers
          </span>
        </Card>
      </div>

      {/* Customer Registry Table */}
      <Card hoverGlow={false} className="p-6 bg-bg-secondary/20 border-border-color">
        <h3 className="text-sm font-bold font-title uppercase tracking-wider text-text-primary mb-6 flex items-center gap-2">
          <Users size={18} className="text-accent-secondary" /> Registered Consumers Directory
        </h3>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 border border-dashed border-border-color rounded-xl text-center text-text-muted text-xs">
            {searchTerm ? "No customers found matching search criteria." : "No customer accounts registered in the database yet."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-semibold">
              <thead>
                <tr className="border-b border-border-color text-text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Email Verification</th>
                  <th className="py-3 px-4">Access Status</th>
                  <th className="py-3 px-4">Registered Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-color/40">
                {filteredUsers.map((customer: any) => {
                  const isBlocked = customer.isBlocked || false;
                  const isVerified = customer.isVerified || false;
                  
                  return (
                    <tr key={customer.id} className="hover:bg-bg-tertiary/20 transition-all">
                      <td className="py-3.5 px-4 font-bold text-text-primary">
                        {customer.name || "N/A"}
                      </td>
                      <td className="py-3.5 px-4 text-text-secondary tracking-mono font-medium">
                        {customer.email || "N/A"}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={isVerified ? "success" : "neutral"} className="flex items-center gap-1 w-fit">
                          {isVerified ? (
                            <>
                              <CheckCircle size={10} /> Verified
                            </>
                          ) : (
                            <>
                              <AlertTriangle size={10} /> Pending
                            </>
                          )}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={isBlocked ? "danger" : "success"}>
                          {isBlocked ? "Blocked" : "Active"}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-text-muted font-medium">
                        {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          onClick={() => {
                            toast((t) => (
                              <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
                                <p className="font-semibold text-text-primary">
                                  Are you sure you want to {isBlocked ? "unblock" : "block"} user account <span className="text-accent-primary font-bold">{customer.email}</span>?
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
                                      toggleBlockMutation.mutate(customer.id);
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
                          }}
                          disabled={toggleBlockMutation.isPending}
                          variant={isBlocked ? "primary" : "danger"}
                          size="sm"
                          className="rounded-full !py-1 !px-2.5"
                        >
                          {isBlocked ? "Unblock Account" : "Block Account"}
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
