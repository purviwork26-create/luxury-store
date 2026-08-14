"use client";

import Link from "next/link";
import Script from "next/script";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { supabase } from "../../lib/supabase";
import { useCart } from "../../context/CartContext";

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderId = searchParams.get("orderId");

  const { clearCart } = useCart();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) {
        setError("Order not found.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

      if (error) {
        console.error("PAYMENT ORDER ERROR:", error);
        setError("Unable to load order.");
        setLoading(false);
        return;
      }

      setOrder(data);
      setLoading(false);
    }

    loadOrder();
  }, [orderId]);

  const handlePayment = async () => {
    try {
      setError("");
      setPaymentLoading(true);

      if (!order) {
        setError("Order not found.");
        setPaymentLoading(false);
        return;
      }

      const response = await fetch(
        "/api/razorpay/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: Number(order.total),
            receipt: order.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.error || "Unable to create payment order."
        );
        setPaymentLoading(false);
        return;
      }

      if (!(window as any).Razorpay) {
        setError(
          "Razorpay is not loaded. Please refresh and try again."
        );
        setPaymentLoading(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

        amount: data.order.amount,

        currency: data.order.currency,

        name: "LUXERY",

        description: "Luxury Perfume Store",

        order_id: data.order.id,

        prefill: {
          name: order.full_name,
          contact: order.phone,
        },
        method: {
          netbanking: true,
          card: true,
          upi: true,
          wallet: true,
        },
        theme: {
          color: "#facc15",
        },

        handler: async function (response: any) {
          try {
            console.log(
              "RAZORPAY PAYMENT RESPONSE:",
              response
            );

            const verifyResponse = await fetch(
              "/api/razorpay/verify-payment",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  orderId: order.id,
                  razorpay_order_id:
                    response.razorpay_order_id,
                  razorpay_payment_id:
                    response.razorpay_payment_id,
                  razorpay_signature:
                    response.razorpay_signature,
                }),
              }
            );

            const verifyData =
              await verifyResponse.json();

            if (
              !verifyResponse.ok ||
              !verifyData.success
            ) {
              console.error(
                "PAYMENT VERIFICATION FAILED:",
                verifyData
              );

              setError(
                verifyData.error ||
                  "Payment verification failed."
              );

              setPaymentLoading(false);
              return;
            }

            console.log(
              "PAYMENT VERIFIED SUCCESSFULLY:",
              verifyData
            );

            await clearCart();

            router.push(
              `/order-success?orderId=${order.id}`
            );
          } catch (verificationError) {
            console.error(
              "VERIFICATION ERROR:",
              verificationError
            );

            setError(
              "Payment verification failed. Please contact support."
            );

            setPaymentLoading(false);
          }
        },

        modal: {
  ondismiss: async function () {
    try {
      await fetch("/api/razorpay/payment-failed", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: order.id,
          paymentStatus: "cancelled",
        }),
      });
    } catch (error) {
      console.error(
        "PAYMENT CANCEL UPDATE ERROR:",
        error
      );
    }

    setPaymentLoading(false);
    setError("Payment cancelled.");
  },
},
      };

      const razorpay = new (window as any).Razorpay(
  options
);

razorpay.on(
  "payment.failed",
  async function (response: any) {
    console.error(
      "RAZORPAY PAYMENT FAILED:",
      response
    );

    try {
      await fetch(
        "/api/razorpay/payment-failed",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId: order.id,
            paymentStatus: "failed",
          }),
        }
      );
    } catch (error) {
      console.error(
        "PAYMENT FAILED UPDATE ERROR:",
        error
      );
    }

    setPaymentLoading(false);
    setError(
      "Payment failed. Please try again."
    );
  }
);

razorpay.open();
    } catch (error) {
      console.error("PAYMENT ERROR:", error);

      setError(
        "Something went wrong while starting payment."
      );

      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">
          Loading payment...
        </p>
      </main>
    );
  }

  if (error && !order) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-red-400 mb-6">
            {error}
          </p>

          <Link
            href="/cart"
            className="bg-white text-black px-6 py-3 rounded-full font-semibold"
          >
            Back to Cart
          </Link>
        </div>
      </main>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <main className="min-h-screen bg-black text-white py-16">
        <div className="max-w-2xl mx-auto px-6">

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">

            <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-3">
              Secure Checkout
            </p>

            <h1 className="text-4xl font-bold mb-8">
              Payment
            </h1>

            <div className="space-y-4 border-b border-zinc-800 pb-6">

              <div className="flex justify-between">
                <span className="text-zinc-400">
                  Customer
                </span>

                <span>
                  {order.full_name}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-zinc-400">
                  City
                </span>

                <span>
                  {order.city}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-zinc-400">
                  Order Status
                </span>

                <span className="text-yellow-400 capitalize">
                  {order.status}
                </span>
              </div>

              <div className="flex justify-between text-xl font-bold pt-4">
                <span>Total</span>

                <span>
                  ₹
                  {Number(order.total).toLocaleString("en-IN")}
                </span>
              </div>

            </div>

            {error && (
              <p className="mt-4 text-red-400 text-sm">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handlePayment}
              disabled={paymentLoading}
              className="w-full mt-8 bg-yellow-400 text-black py-4 rounded-full font-bold hover:bg-yellow-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {paymentLoading
                ? "Processing..."
                : "Pay Now"}
            </button>

            <Link
              href="/cart"
              className="block text-center mt-5 text-zinc-400 hover:text-white transition"
            >
              Back to Cart
            </Link>

          </div>

        </div>
      </main>
    </>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-black text-white flex items-center justify-center">
          <p className="text-zinc-400">
            Loading payment...
          </p>
        </main>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}