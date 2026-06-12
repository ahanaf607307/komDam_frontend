"use client";

import React, { useState } from "react";
import Navbar from "../../components/layout/navbar";
import Footer from "../../components/layout/footer";
import Button from "../../components/ui/button";
import Card from "../../components/ui/card";
import Badge from "../../components/ui/badge";
import Input from "../../components/ui/input";
import Skeleton from "../../components/ui/skeleton";
import RoleGate from "../../components/layout/role-gate";
import { api } from "../../utils/axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { 
  CreditCard, MapPin, Truck, Plus, Check, 
  ArrowRight, ShieldCheck, ShoppingCart, Tag, ChevronDown, CheckCircle2
} from "lucide-react";

export default function Checkout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Selected parameters
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [gateway, setGateway] = useState<"STRIPE">("STRIPE");

  // Inline address creation states
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  // Stripe Card Payment Simulation Modal States
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [stripePaying, setStripePaying] = useState(false);

  // Success Receipt states
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState<any>(null);

  // 1. Fetch Cart details
  const { data: cartData, isLoading: cartLoading } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const res = await api.get("/users/cart");
      return res.data.data;
    }
  });

  // 2. Fetch User Addresses
  const { data: addresses, isLoading: addressLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: async () => {
      const res = await api.get("/users/addresses");
      const list = res.data.data;
      // Proactively select the default address
      if (list && list.length > 0) {
        const def = list.find((a: any) => a.isDefault);
        setSelectedAddressId(def ? def.id : list[0].id);
      }
      return list;
    }
  });

  // 3. Mutation: Create Shipping Address Inline
  const createAddressMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/users/addresses", {
        street, city, state, postalCode, country, phone, isDefault
      });
      return res.data.data;
    },
    onSuccess: (newAddress) => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setSelectedAddressId(newAddress.id);
      setShowAddAddress(false);
      
      // Reset form fields
      setStreet("");
      setCity("");
      setState("");
      setPostalCode("");
      setCountry("");
      setPhone("");
      setIsDefault(false);
      toast.success("Shipping address successfully saved to your address book!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to save address.");
    }
  });

  // 4. Mutation: Checkout Order Placement
  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        shippingAddressId: selectedAddressId,
        gateway
      };
      if (couponCode.trim()) {
        payload.couponCode = couponCode.toUpperCase().trim();
      }
      const res = await api.post("/users/orders", payload);
      return res.data.data;
    },
    onSuccess: (orderData) => {
      if (orderData.paymentSession?.url) {
        toast.loading("Redirecting to Stripe checkout portal...");
        window.location.href = orderData.paymentSession.url;
      } else {
        toast.error("Failed to generate payment session link.");
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Checkout failed. Please inspect fields.");
    }
  });

  // 5. Simulated payment triggers
  const handleStripePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvc) {
      toast.error("Please fill all simulated credit card inputs.");
      return;
    }

    setStripePaying(true);
    // Simulate a secure bank handshake latency
    setTimeout(async () => {
      try {
        // Trigger simulated payment success on backend
        await api.post(`/users/payments/stripe/success`, {
          orderId: successReceipt.orderId,
          transactionId: `TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          paymentIntentId: successReceipt.paymentSession?.paymentIntentId || "pi_mock_123"
        });

        setStripePaying(false);
        setShowStripeModal(false);
        setOrderSuccess(true);
        queryClient.invalidateQueries({ queryKey: ["cart"] });
      } catch (err) {
        setStripePaying(false);
        toast.error("Simulated transaction failed. Review your credit limit.");
      }
    }, 2000);
  };

  const handleCheckoutSubmit = () => {
    if (!selectedAddressId) {
      toast.error("Please select or add a shipping address.");
      return;
    }
    checkoutMutation.mutate();
  };

  // Render receipt screen if checkout finishes
  if (orderSuccess && successReceipt) {
    return (
      <div className="min-h-screen flex flex-col bg-bg-primary">
        <Navbar />
        <main className="mx-auto max-w-lg px-4 py-20 flex-1 flex flex-col justify-center items-center text-center">
          <div className="glass p-8 border border-border-color rounded-2xl flex flex-col items-center max-w-md w-full relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5 gradient-bg"></div>
            
            <div className="w-16 h-16 rounded-full bg-accent-success/15 text-accent-success flex items-center justify-center mb-6">
              <CheckCircle2 size={38} className="animate-pulse" />
            </div>

            <h1 className="text-2xl font-extrabold text-text-primary tracking-tight font-title mb-2">
              Order Placed Successfully!
            </h1>
            
            <p className="text-xs text-text-secondary leading-relaxed mb-6">
              Thank you for shopping with komDam. Your dispatch queue has been initialized by department managers.
            </p>

            <div className="w-full border-t border-b border-border-color py-4 mb-8 space-y-2 text-left text-xs font-medium text-text-secondary">
              <div className="flex justify-between">
                <span>Transaction Code</span>
                <span className="text-accent-primary font-bold tracking-mono">{successReceipt.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Gateway</span>
                <span className="text-text-primary font-semibold uppercase">{successReceipt.gateway}</span>
              </div>
              <div className="flex justify-between">
                <span>Amount Paid</span>
                <span className="text-accent-secondary font-bold font-title">${successReceipt.totalAmount?.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <Button
                onClick={() => router.push("/")}
                variant="secondary"
                size="sm"
                className="flex-1 rounded-full font-bold"
              >
                Back to Store
              </Button>
              <Button
                onClick={() => router.push("/dashboard/orders")}
                variant="primary"
                size="sm"
                className="flex-1 rounded-full font-bold"
              >
                Track Orders
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />

      <RoleGate allowedRoles={["CUSTOMER"]}>
        <main className="w-full max-w-[1920px] mx-auto px-4 py-12 sm:px-10 lg:px-16 flex-1 flex flex-col text-left">
          
          <div className="flex items-center gap-2 border-b border-border-color pb-6 mb-8 shrink-0">
            <ShoppingCart size={28} className="text-accent-primary" />
            <h1 className="text-3xl font-extrabold tracking-tight font-title">
              Storefront <span className="gradient-text">Checkout</span>
            </h1>
          </div>

          {cartLoading || addressLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-32 w-full rounded-xl" />
              </div>
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          ) : !cartData?.items || cartData.items.length === 0 ? (
            <div className="glass p-12 rounded-xl text-center flex flex-col items-center justify-center max-w-lg mx-auto w-full my-12 border border-border-color">
              <ShoppingCart size={36} className="text-text-muted mb-4" />
              <h2 className="text-xl font-bold font-title mb-2">No Items in Checkout</h2>
              <Button onClick={() => router.push("/products")} variant="primary" size="sm" className="mt-4 rounded-full">
                Go to Products
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start w-full">
              {/* Left Column: Delivery Details & Payments */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* 1. Shipping Address Book Selection */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-base text-text-primary tracking-tight flex items-center gap-2 font-title">
                      <MapPin size={18} className="text-accent-primary" />
                      1. Delivery Address
                    </h3>
                    <button
                      onClick={() => setShowAddAddress(!showAddAddress)}
                      className="text-xs text-accent-primary hover:text-accent-primary-hover font-semibold flex items-center gap-1 transition-all"
                    >
                      <Plus size={14} /> Add New Address
                    </button>
                  </div>

                  {/* Inline Address Creation Form */}
                  {showAddAddress && (
                    <Card hoverGlow={false} className="p-6 bg-bg-secondary space-y-4 animate-slide-up">
                      <h4 className="text-xs font-bold font-title uppercase tracking-wider text-accent-primary">Create New Shipping Address</h4>
                      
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
                          placeholder="e.g. Dhaka"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                        />
                        <Input
                          label="State / Province (Optional)"
                          placeholder="e.g. Dhaka Division"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                        />
                        <Input
                          label="Postal Code"
                          placeholder="e.g. 1212"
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
                          placeholder="e.g. +8801700000000"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          id="is-default-checkbox"
                          checked={isDefault}
                          onChange={(e) => setIsDefault(e.target.checked)}
                          className="w-4 h-4 rounded border-border-color text-accent-primary bg-bg-input focus:ring-accent-primary/20"
                        />
                        <label htmlFor="is-default-checkbox" className="text-text-secondary cursor-pointer">
                          Set as Default Address
                        </label>
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <Button
                          onClick={() => setShowAddAddress(false)}
                          variant="ghost"
                          size="sm"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => createAddressMutation.mutate()}
                          isLoading={createAddressMutation.isPending}
                          variant="primary"
                          size="sm"
                        >
                          Save Address
                        </Button>
                      </div>
                    </Card>
                  )}

                  {/* List of select-ready addresses */}
                  {addresses && addresses.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {addresses.map((addr: any) => {
                        const isSelected = selectedAddressId === addr.id;
                        return (
                          <div
                            key={addr.id}
                            onClick={() => setSelectedAddressId(addr.id)}
                            className={`p-4 rounded-xl border cursor-pointer text-xs leading-relaxed transition-all flex flex-col justify-between text-left relative overflow-hidden ${
                              isSelected
                                ? "glass border-accent-primary shadow-glow text-text-primary"
                                : "bg-bg-secondary/40 border-border-color hover:border-text-secondary text-text-secondary"
                            }`}
                          >
                            <div>
                              <div className="flex justify-between items-start mb-2 gap-2">
                                <span className="font-semibold text-text-primary">Ship Destination</span>
                                {addr.isDefault && <Badge variant="primary">Default</Badge>}
                              </div>
                              <p className="text-text-primary font-medium">{addr.street}</p>
                              <p>{addr.city}, {addr.state ? `${addr.state}, ` : ""}{addr.postalCode}</p>
                              <p>{addr.country}</p>
                              <p className="text-[10px] text-text-muted mt-2 font-mono">📞 {addr.phone}</p>
                            </div>
                            
                            {isSelected && (
                              <div className="absolute bottom-2 right-2 text-accent-primary bg-accent-primary/10 p-1 rounded-full">
                                <Check size={14} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    !showAddAddress && (
                      <div className="text-center p-8 border border-dashed border-border-color rounded-xl text-text-muted text-xs">
                        No addresses registered in address book. Click "Add New Address" to register.
                      </div>
                    )
                  )}
                </div>

                {/* 2. Payment Method */}
                <div className="space-y-4 pt-4 border-t border-border-color/60">
                  <h3 className="font-bold text-base text-text-primary tracking-tight flex items-center gap-2 font-title">
                    <CreditCard size={18} className="text-accent-primary" />
                    2. Payment Method
                  </h3>

                  <div className="p-4 rounded-xl border border-accent-primary bg-bg-secondary/40 flex items-center justify-between text-left">
                    <div>
                      <span className="text-xs font-bold text-text-primary font-title block">Stripe Gateway</span>
                      <p className="text-[10px] text-text-muted mt-1 leading-relaxed font-semibold">Secure card-handshake payment processing simulator.</p>
                    </div>
                    <Badge variant="primary" className="shadow-md">Active</Badge>
                  </div>
                </div>

              </div>

              {/* Right Column: Checkout summary & confirmation */}
              <div className="lg:col-span-1 space-y-6 sticky top-24">
                <div className="glass border border-border-color rounded-xl p-6 space-y-6">
                  
                  {/* Cart preview checklist */}
                  <div>
                    <h3 className="font-bold text-xs tracking-wider uppercase text-text-primary mb-4 font-title border-b border-border-color pb-2">
                      Review Items ({cartData.items.length})
                    </h3>
                    <div className="space-y-3 max-h-36 overflow-y-auto pr-1">
                      {cartData.items.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center text-xs font-medium gap-2">
                          <div className="min-w-0">
                            <span className="text-text-primary font-semibold block truncate">{item.product?.name}</span>
                            <span className="text-[10px] text-text-muted">{item.variant?.name} x {item.quantity}</span>
                          </div>
                          <span className="text-accent-primary font-semibold shrink-0 font-title">
                            ${(item.snapshotPrice * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Coupon forms */}
                  <div className="space-y-2 pt-2 border-t border-border-color/60">
                    <span className="text-xs font-semibold text-text-secondary tracking-wide flex items-center gap-1.5 font-title">
                      <Tag size={14} className="text-accent-primary" /> Active Coupon Rules
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. FLASH20"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="flex-1 bg-bg-input border border-border-color rounded-md px-3 py-2 text-xs text-text-primary focus:border-accent-primary uppercase"
                      />
                    </div>
                    <p className="text-[9px] text-text-muted leading-relaxed">
                      Codes automatically validated on checkout.
                    </p>
                  </div>

                  {/* Cart breakdown aggregates */}
                  <div className="space-y-3 text-xs font-medium text-text-secondary border-t border-border-color/60 pt-4">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="text-text-primary font-semibold font-title">${cartData.subtotal.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Shipping Charge</span>
                      <span className="text-text-primary font-semibold font-title">
                        {cartData.shippingCost === 0 ? "Free" : `$${cartData.shippingCost.toFixed(2)}`}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Sales Tax (5%)</span>
                      <span className="text-text-primary font-semibold font-title">${cartData.tax.toFixed(2)}</span>
                    </div>
                    
                    <div className="border-t border-border-color/60 pt-4 flex justify-between items-baseline">
                      <span className="text-sm font-semibold text-text-primary">Grand Total</span>
                      <span className="text-2xl font-extrabold text-accent-primary font-title">
                        ${cartData.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      onClick={handleCheckoutSubmit}
                      disabled={checkoutMutation.isPending}
                      isLoading={checkoutMutation.isPending}
                      variant="primary"
                      size="lg"
                      rightIcon={<ArrowRight size={16} />}
                      className="w-full rounded-full shadow-lg font-bold"
                    >
                      Place Order
                    </Button>
                  </div>

                  {/* Guarantee terms */}
                  <p className="text-[10px] text-text-muted text-center leading-relaxed">
                    By submitting orders, you consent to our refund timelines. Transactions fully encrypted.
                  </p>
                </div>
              </div>
            </div>
          )}

        </main>
      </RoleGate>

      {/* 6. Simulated Stripe Payment Credit Card Modal */}
      {showStripeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop mask */}
          <div
            onClick={() => setShowStripeModal(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Dialog Content Box */}
          <div className="relative glass border border-border-color rounded-2xl max-w-md w-full p-6 text-left space-y-6 shadow-2xl animate-slide-up">
            <div className="absolute top-0 inset-x-0 h-1.5 gradient-bg"></div>
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent-primary/10 text-accent-primary flex items-center justify-center border border-accent-primary/20 shrink-0">
                <CreditCard size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-text-primary tracking-tight font-title">Secure Payment (Stripe Simulator)</h3>
                <p className="text-[10px] text-text-muted">Enter any dummy card to complete transaction</p>
              </div>
            </div>

            <form onSubmit={handleStripePaymentSubmit} className="space-y-4 text-xs font-semibold">
              <Input
                label="Cardholder Name"
                placeholder="e.g. John Doe"
                required
              />
              
              <Input
                label="Credit Card Number"
                placeholder="4000 1234 5678 9010"
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                maxLength={19}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Expiration Date"
                  placeholder="MM/YY"
                  required
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  maxLength={5}
                />
                <Input
                  label="Secure CVC Code"
                  placeholder="123"
                  required
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  maxLength={3}
                />
              </div>

              <div className="bg-bg-tertiary/60 border border-border-color p-4 rounded-xl flex items-center justify-between text-xs font-medium">
                <span className="text-text-secondary">Amount charging:</span>
                <span className="text-accent-primary font-bold text-sm font-title">${successReceipt?.totalAmount?.toFixed(2)}</span>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  onClick={() => setShowStripeModal(false)}
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                >
                  Cancel
                </Button>
                
                <Button
                  type="submit"
                  disabled={stripePaying}
                  isLoading={stripePaying}
                  variant="primary"
                  size="sm"
                  className="flex-1 font-bold"
                >
                  Pay Now
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
