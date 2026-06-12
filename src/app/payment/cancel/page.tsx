"use client";

import React, { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import Button from "../../../components/ui/button";
import Card from "../../../components/ui/card";
import { XCircle, ArrowRight, ClipboardList } from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderId = searchParams.get("orderId") || "";

  return (
    <Card hoverGlow={false} className="p-10 border border-border-color rounded-2xl flex flex-col items-center max-w-md w-full relative overflow-hidden bg-bg-secondary/40">
      <div className="absolute top-0 inset-x-0 h-1.5 bg-accent-danger"></div>
      <XCircle size={44} className="text-accent-danger mb-6 animate-pulse" />
      <h1 className="text-2xl font-extrabold text-text-primary tracking-tight font-title mb-2">
        Payment Cancelled
      </h1>
      <p className="text-xs text-text-secondary leading-relaxed text-center mb-8">
        Your payment session was cancelled or not completed. Don't worry, your order has been saved as pending. You can complete the checkout anytime from your dashboard orders.
      </p>

      <div className="flex flex-col gap-3 w-full">
        {orderId && (
          <Button
            onClick={() => router.push(`/dashboard/orders?id=${orderId}`)}
            variant="primary"
            size="md"
            leftIcon={<ClipboardList size={16} />}
            className="w-full rounded-full font-bold shadow-lg"
          >
            Go to Order Details to Pay
          </Button>
        )}
        <Button
          onClick={() => router.push("/cart")}
          variant="secondary"
          size="md"
          className="w-full rounded-full"
        >
          Return to Shopping Cart
        </Button>
        <Button
          onClick={() => router.push("/")}
          variant="ghost"
          size="md"
          rightIcon={<ArrowRight size={16} />}
          className="w-full rounded-full !text-xs !py-2 hover:bg-bg-tertiary/40 text-text-muted hover:text-text-primary"
        >
          Back to Storefront
        </Button>
      </div>
    </Card>
  );
}

export default function PaymentCancel() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      <main className="mx-auto max-w-lg px-4 py-20 flex-1 flex flex-col justify-center items-center">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center p-12">
            <XCircle size={36} className="text-accent-danger mb-4" />
            <p className="text-xs text-text-muted">Loading cancellation page...</p>
          </div>
        }>
          <PaymentCancelContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
