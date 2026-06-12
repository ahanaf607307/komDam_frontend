"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../utils/axios";
import { toast } from "react-hot-toast";
import Card from "../../../components/ui/card";
import Badge from "../../../components/ui/badge";
import Skeleton from "../../../components/ui/skeleton";
import Button from "../../../components/ui/button";
import Input from "../../../components/ui/input";
import { MapPin, Plus, Trash2, Edit2, Check, Home, ShieldCheck } from "lucide-react";

export default function CustomerAddresses() {
  const queryClient = useQueryClient();

  // Form toggles and values
  const [showForm, setShowForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  // 1. Fetch Shipping Addresses
  const { data: addresses, isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: async () => {
      const res = await api.get("/users/addresses");
      return res.data.data;
    }
  });

  // 2. Mutation: Create/Save Shipping Address
  const saveAddressMutation = useMutation({
    mutationFn: async () => {
      const payload = { street, city, state, postalCode, country, phone, isDefault };
      
      if (editingAddressId) {
        // Edit Mode
        const res = await api.patch(`/users/addresses/${editingAddressId}`, payload);
        return res.data;
      } else {
        // Create Mode
        const res = await api.post("/users/addresses", payload);
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setShowForm(false);
      resetForm();
      toast.success(editingAddressId ? "Address successfully updated!" : "New address added to book!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to save address.");
    }
  });

  // 3. Mutation: Delete Shipping Address
  const deleteAddressMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/users/addresses/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete address.");
    }
  });

  const resetForm = () => {
    setEditingAddressId(null);
    setStreet("");
    setCity("");
    setState("");
    setPostalCode("");
    setCountry("");
    setPhone("");
    setIsDefault(false);
  };

  const handleEditClick = (addr: any) => {
    setEditingAddressId(addr.id);
    setStreet(addr.street);
    setCity(addr.city);
    setState(addr.state || "");
    setPostalCode(addr.postalCode);
    setCountry(addr.country);
    setPhone(addr.phone);
    setIsDefault(addr.isDefault);
    setShowForm(true);
  };

  const handleDeleteClick = (id: string) => {
    toast((t) => (
      <div className="flex flex-col gap-2.5 text-xs text-text-primary p-1">
        <p className="font-semibold text-text-primary">
          Are you sure you want to permanently delete this address from your book?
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
            variant="danger"
            className="!py-1 !px-2.5 !text-[10px] rounded-full font-bold"
            onClick={() => {
              toast.dismiss(t.id);
              deleteAddressMutation.mutate(id);
            }}
          >
            Delete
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
  };

  const handleToggleDefault = async (addr: any) => {
    if (addr.isDefault) return; // Already default
    try {
      await api.patch(`/users/addresses/${addr.id}`, { isDefault: true });
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Primary shipping address updated!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to set default.");
    }
  };

  return (
    <div className="space-y-6 text-left animate-slide-up">
      <div className="flex justify-between items-center border-b border-border-color pb-4 mb-4">
        <div className="flex items-center gap-2">
          <MapPin size={22} className="text-accent-primary" />
          <h1 className="text-xl font-bold font-title">Shipping Address Book</h1>
        </div>

        {!showForm && (
          <Button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            variant="primary"
            size="sm"
            leftIcon={<Plus size={14} />}
            className="rounded-full"
          >
            Add Address
          </Button>
        )}
      </div>

      {/* Shipping Address Form */}
      {showForm && (
        <Card hoverGlow={false} className="p-6 bg-bg-secondary border-border-color space-y-4 animate-slide-up">
          <h3 className="text-sm font-bold font-title uppercase tracking-wider text-accent-primary">
            {editingAddressId ? "Edit Shipping Destination" : "Create New Shipping Destination"}
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
            <Input
              label="Street Address"
              placeholder="e.g. 123 Cyber Lane"
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
            />
            <Input
              label="City"
              placeholder="e.g. Chittagong"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Input
              label="State / Province (Optional)"
              placeholder="e.g. Chittagong Division"
              value={state}
              onChange={(e) => setState(e.target.value)}
            />
            <Input
              label="Postal Code"
              placeholder="e.g. 4000"
              required
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
            />
            <Input
              label="Country"
              placeholder="e.g. Bangladesh"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
            <Input
              label="Contact Phone"
              placeholder="e.g. +8801800000000"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 pt-2 text-xs font-medium">
            <input
              type="checkbox"
              id="is-default-address-cb"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded border-border-color text-accent-primary bg-bg-input focus:ring-accent-primary/20"
            />
            <label htmlFor="is-default-address-cb" className="text-text-secondary cursor-pointer">
              Mark as Primary Shipping Address
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              variant="ghost"
              size="sm"
            >
              Cancel
            </Button>
            <Button
              onClick={() => saveAddressMutation.mutate()}
              isLoading={saveAddressMutation.isPending}
              variant="primary"
              size="sm"
            >
              Save Address
            </Button>
          </div>
        </Card>
      )}

      {/* Address Cards List */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
        </div>
      ) : !addresses || addresses.length === 0 ? (
        !showForm && (
          <div className="glass border border-border-color p-12 rounded-xl text-center flex flex-col items-center justify-center my-6">
            <MapPin size={36} className="text-text-muted mb-4 animate-bounce" />
            <h3 className="text-base font-bold font-title mb-1">No Addresses Saved</h3>
            <p className="text-xs text-text-secondary mb-6 max-w-xs leading-relaxed">
              Your address book is empty. Save shipping destinations here for faster checkouts!
            </p>
            <Button onClick={() => setShowForm(true)} variant="primary" size="sm" className="rounded-full">
              Add First Address
            </Button>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {addresses.map((addr: any) => (
            <Card
              key={addr.id}
              hoverGlow={false}
              className={`p-5 flex flex-col justify-between border text-xs leading-relaxed text-left relative ${
                addr.isDefault
                  ? "glass border-accent-primary/30 text-text-primary"
                  : "bg-bg-secondary/35 border-border-color text-text-secondary"
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-3 gap-2">
                  <Badge variant={addr.isDefault ? "primary" : "neutral"} className="flex items-center gap-1">
                    <Home size={10} /> {addr.isDefault ? "Primary Address" : "Destination"}
                  </Badge>
                  
                  {!addr.isDefault && (
                    <button
                      onClick={() => handleToggleDefault(addr)}
                      className="text-[9px] text-text-muted hover:text-accent-primary font-bold uppercase tracking-wider transition-all"
                    >
                      Make Default
                    </button>
                  )}
                </div>

                <p className="text-sm text-text-primary font-semibold font-title tracking-tight mb-1">
                  {addr.street}
                </p>
                <p>{addr.city}, {addr.state ? `${addr.state}, ` : ""}{addr.postalCode}</p>
                <p>{addr.country}</p>
                <p className="text-[10px] text-text-muted mt-2 font-mono">📞 Phone: {addr.phone}</p>
              </div>

              <div className="flex justify-end gap-3 border-t border-border-color/60 pt-4 mt-6">
                <button
                  onClick={() => handleEditClick(addr)}
                  className="flex items-center gap-1 text-[10px] text-text-muted hover:text-accent-primary font-bold uppercase tracking-wider transition-all"
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button
                  onClick={() => handleDeleteClick(addr.id)}
                  disabled={deleteAddressMutation.isPending}
                  className="flex items-center gap-1 text-[10px] text-text-muted hover:text-accent-danger font-bold uppercase tracking-wider transition-all disabled:opacity-40"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
