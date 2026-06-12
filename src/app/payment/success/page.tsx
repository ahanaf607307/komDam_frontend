"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "../../../utils/axios";
import { toast } from "react-hot-toast";
import Navbar from "../../../components/layout/navbar";
import Footer from "../../../components/layout/footer";
import Button from "../../../components/ui/button";
import Card from "../../../components/ui/card";
import { CheckCircle2, XCircle, Loader2, ArrowRight, ClipboardList } from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const sessionId = searchParams.get("session_id") || "";
  const orderId = searchParams.get("orderId") || "";

  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!sessionId || !orderId) {
      setStatus("error");
      setErrorMsg("Missing order ID or checkout session ID.");
      return;
    }

    const confirmPayment = async () => {
      try {
        await api.post("/payments/stripe/confirm-payment", {
          orderId,
          sessionId
        });
        setStatus("success");
        toast.success("Payment verified successfully!");
      } catch (err: any) {
        console.error("Payment confirmation failed:", err);
        setStatus("error");
        setErrorMsg(err.response?.data?.message || "Failed to verify payment session.");
      }
    };

    confirmPayment();
  }, [sessionId, orderId]);

  if (status === "verifying") {
    return (
      <Card hoverGlow={false} className="p-10 border border-border-color rounded-2xl flex flex-col items-center max-w-md w-full relative overflow-hidden bg-bg-secondary/40">
        <div className="absolute top-0 inset-x-0 h-1.5 gradient-bg"></div>
        <Loader2 size={40} className="animate-spin text-accent-primary mb-6" />
        <h1 className="text-xl font-bold text-text-primary tracking-tight font-title mb-2">
          Verifying Payment...
        </h1>
        <p className="text-xs text-text-secondary leading-relaxed text-center">
          We are securely contacting Stripe to verify your transaction status. Please do not close or reload this window.
        </p>
      </Card>
    );
  }

  if (status === "error") {
    return (
      <Card hoverGlow={false} className="p-10 border border-border-color rounded-2xl flex flex-col items-center max-w-md w-full relative overflow-hidden bg-bg-secondary/40">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-accent-danger"></div>
        <XCircle size={44} className="text-accent-danger mb-6 animate-pulse" />
        <h1 className="text-xl font-bold text-text-primary tracking-tight font-title mb-2">
          Verification Failed
        </h1>
        <p className="text-xs text-text-secondary leading-relaxed text-center mb-6">
          {errorMsg || "An error occurred during payment verification. Please check your dashboard orders to retry payment."}
        </p>
        <div className="flex flex-col gap-2 w-full">
          <Button onClick={() => router.push(`/dashboard/orders?id=${orderId}`)} variant="primary" className="w-full rounded-full">
            Inspect Order History
          </Button>
          <Button onClick={() => router.push("/")} variant="secondary" className="w-full rounded-full">
            Back to Storefront
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card hoverGlow={false} className="p-10 border border-border-color rounded-2xl flex flex-col items-center max-w-md w-full relative overflow-hidden bg-bg-secondary/40">
      <div className="absolute top-0 inset-x-0 h-1.5 bg-accent-success"></div>
      <CheckCircle2 size={44} className="text-accent-success mb-6 animate-pulse" />
      <h1 className="text-2xl font-extrabold text-text-primary tracking-tight font-title mb-2">
        Payment Verified!
      </h1>
      <p className="text-xs text-text-secondary leading-relaxed text-center mb-8">
        Your payment has been successfully captured and processed via Stripe secure gateway. The dispatch queue has been initialized!
      </p>

      <div className="flex flex-col gap-3 w-full">
        <Button
          onClick={() => router.push("/dashboard/orders")}
          variant="primary"
          size="md"
          leftIcon={<ClipboardList size={16} />}
          className="w-full rounded-full font-bold shadow-lg"
        >
          View Order History
        </Button>
        <Button
          onClick={() => router.push("/")}
          variant="secondary"
          size="md"
          rightIcon={<ArrowRight size={16} />}
          className="w-full rounded-full"
        >
          Back to Storefront
        </Button>
      </div>
    </Card>
  );
}

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      <main className="mx-auto max-w-lg px-4 py-20 flex-1 flex flex-col justify-center items-center">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center p-12">
            <Loader2 size={36} className="animate-spin text-accent-primary mb-4" />
            <p className="text-xs text-text-muted">Loading checkout session...</p>
          </div>
        }>
          <PaymentSuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
