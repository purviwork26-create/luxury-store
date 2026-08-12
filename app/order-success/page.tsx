"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { supabase } from "../../lib/supabase";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

      if (error) {
        console.error("ORDER SUCCESS ERROR:", error);
        setLoading(false);
        return;
      }

      setOrder(data);
      setLoading(false);
    }

    loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">
          Loading order...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6 py-16">
      <div className="max-w-xl w-full text-center">

        <div className="w-24 h-24 mx-auto rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center mb-8">
          <span className="text-5xl text-green-400">
            ✓
          </span>
        </div>

        <p className="text-green-400 uppercase tracking-[0.25em] text-sm mb-3">
          Payment Successful
        </p>

        <h1 className="text-4xl md:text-5xl font-bold mb-5">
          Thank You!
        </h1>

        <p className="text-zinc-400 text-lg mb-10">
          Your order has been placed successfully.
        </p>

        {order && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-left mb-8">

            <div className="flex justify-between gap-4 mb-4">
              <span className="text-zinc-400">
                Order ID
              </span>

              <span className="text-sm break-all">
                {order.id}
              </span>
            </div>

            <div className="flex justify-between mb-4">
              <span className="text-zinc-400">
                Customer
              </span>

              <span>
                {order.full_name}
              </span>
            </div>

            <div className="flex justify-between mb-4">
              <span className="text-zinc-400">
                City
              </span>

              <span>
                {order.city}
              </span>
            </div>

            <div className="flex justify-between mb-4">
              <span className="text-zinc-400">
                Payment
              </span>

              <span className="text-green-400 capitalize">
                {order.status}
              </span>
            </div>

            <div className="border-t border-zinc-800 pt-4 flex justify-between text-xl font-bold">
              <span>Total</span>

              <span>
                ₹
                {Number(order.total).toLocaleString("en-IN")}
              </span>
            </div>

          </div>
        )}

        <Link
          href="/"
          className="inline-block bg-white text-black px-8 py-4 rounded-full font-bold hover:bg-gray-200 transition"
        >
          Continue Shopping
        </Link>

      </div>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-black text-white flex items-center justify-center">
          <p className="text-zinc-400">
            Loading order...
          </p>
        </main>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}