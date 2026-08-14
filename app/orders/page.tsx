"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

type Order = {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  total: number;
  status: string;
  payment_status: string | null;
  order_status: string | null;
  created_at: string;
};

const ORDER_STEPS = [
  {
    key: "confirmed",
    label: "Confirmed",
    icon: "✓",
  },
  {
    key: "processing",
    label: "Processing",
    icon: "⚙",
  },
  {
    key: "dispatched",
    label: "Dispatched",
    icon: "📦",
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    icon: "🚚",
  },
  {
    key: "delivered",
    label: "Delivered",
    icon: "✓",
  },
];

function normalizeStatus(
  status: string | null | undefined
) {
  if (!status) {
    return "confirmed";
  }

  return status
    .toLowerCase()
    .trim()
    .replace(/-/g, "_")
    .replace(/\s+/g, "_");
}

function getStatusIndex(
  status: string | null | undefined
) {
  const normalized = normalizeStatus(status);

  const index = ORDER_STEPS.findIndex(
    (step) => step.key === normalized
  );

  return index >= 0 ? index : 0;
}

function getPaymentLabel(
  paymentStatus: string | null,
  status: string
) {
  const payment = normalizeStatus(paymentStatus);

  if (
    payment === "paid" ||
    status.toLowerCase() === "paid"
  ) {
    return "Paid";
  }

  if (payment === "failed") {
    return "Failed";
  }

  return "Pending";
}

export default function OrdersPage() {
  const {
    user,
    loading: authLoading,
  } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null =
      null;

    async function loadOrders(
      showLoading = true
    ) {
      if (authLoading) return;

      if (!user) {
        setLoading(false);
        return;
      }

      if (showLoading) {
        setLoading(true);
      }

      const {
        data,
        error,
      } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .eq("payment_status", "paid")
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        console.error(
          "ORDERS LOAD ERROR:",
          error
        );

        setOrders([]);
        setLoading(false);
        return;
      }

      console.log(
        "CUSTOMER ORDERS:",
        data
      );

      setOrders(data || []);
      setLoading(false);
    }

    loadOrders();

    if (user && !authLoading) {
      interval = setInterval(() => {
        loadOrders(false);
      }, 3000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">
          Loading orders...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center max-w-md">

          <div className="text-6xl mb-6">
            🔐
          </div>

          <h1 className="text-4xl font-bold mb-4">
            Please Login
          </h1>

          <p className="text-zinc-400 mb-8">
            Login to view your orders.
          </p>

          <Link
            href="/login"
            className="inline-block bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
          >
            Login
          </Link>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white py-12">

      <div className="max-w-5xl mx-auto px-6">

        {/* HEADER */}

        <div className="mb-10">

          <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-2">
            Your Account
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            My Orders
          </h1>

          <p className="text-zinc-400 mt-3">
            {user.email}
          </p>

        </div>

        {/* NO ORDERS */}

        {orders.length === 0 ? (

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-10 text-center">

            <div className="text-6xl mb-6">
              📦
            </div>

            <h2 className="text-2xl font-bold mb-3">
              No Orders Yet
            </h2>

            <p className="text-zinc-400 mb-8">
              Your orders will appear here.
            </p>

            <Link
              href="/"
              className="inline-block bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
            >
              Start Shopping
            </Link>

          </div>

        ) : (

          <div className="space-y-6">

            {orders.map((order) => {

              /*
               * IMPORTANT:
               * Admin updates order_status.
               * My Orders reads the same order_status.
               */

              const currentStatus =
                normalizeStatus(
                  order.order_status
                );

              const currentIndex =
                getStatusIndex(
                  currentStatus
                );

              const currentStep =
                ORDER_STEPS[
                  currentIndex
                ];

              const paymentLabel =
                getPaymentLabel(
                  order.payment_status,
                  order.status
                );

              return (
                <div
                  key={order.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden"
                >

                  {/* ORDER HEADER */}

                  <div className="p-6 border-b border-zinc-800">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">

                      <div>

                        <p className="text-zinc-500 text-xs uppercase tracking-wider">
                          Order ID
                        </p>

                        <p className="text-sm mt-1 break-all text-zinc-300">
                          {order.id}
                        </p>

                        <p className="text-zinc-500 text-sm mt-3">
                          {new Date(
                            order.created_at
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>

                      </div>

                      <div className="flex items-center gap-8">

                        {/* PAYMENT */}

                        <div>

                          <p className="text-zinc-500 text-xs uppercase tracking-wider">
                            Payment
                          </p>

                          <span
                            className={`inline-flex mt-2 px-4 py-2 rounded-full text-sm font-semibold ${
                              paymentLabel ===
                              "Paid"
                                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                : paymentLabel ===
                                  "Failed"
                                ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                            }`}
                          >
                            {paymentLabel}
                          </span>

                        </div>

                        {/* TOTAL */}

                        <div>

                          <p className="text-zinc-500 text-xs uppercase tracking-wider">
                            Total
                          </p>

                          <p className="text-xl font-bold mt-2 text-yellow-400">
                            ₹
                            {Number(
                              order.total
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>

                        </div>

                      </div>

                    </div>

                  </div>

                  {/* ORDER TRACKING */}

                  <div className="p-6">

                    <div className="flex items-center justify-between mb-8">

                      <div>

                        <p className="text-zinc-500 text-xs uppercase tracking-wider">
                          Order Tracking
                        </p>

                        <h2 className="text-xl font-bold mt-1">
                          {currentStep?.label ||
                            "Confirmed"}
                        </h2>

                      </div>

                      <div className="text-3xl">
                        {currentStep?.icon}
                      </div>

                    </div>

                    {/* PROGRESS BAR */}

                    <div className="relative">

                      <div className="absolute top-5 left-0 right-0 h-1 bg-zinc-800 rounded-full" />

                      <div
                        className="absolute top-5 left-0 h-1 bg-yellow-400 rounded-full transition-all duration-500"
                        style={{
                          width:
                            currentIndex === 0
                              ? "0%"
                              : `${
                                  (currentIndex /
                                    (ORDER_STEPS.length -
                                      1)) *
                                  100
                                }%`,
                        }}
                      />

                      <div className="relative grid grid-cols-5">

                        {ORDER_STEPS.map(
                          (
                            step,
                            index
                          ) => {

                            const completed =
                              index <=
                              currentIndex;

                            const current =
                              index ===
                              currentIndex;

                            return (
                              <div
                                key={
                                  step.key
                                }
                                className="flex flex-col items-center text-center"
                              >

                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 text-sm transition ${
                                    completed
                                      ? "bg-yellow-400 border-yellow-400 text-black"
                                      : "bg-zinc-900 border-zinc-700 text-zinc-500"
                                  } ${
                                    current
                                      ? "ring-4 ring-yellow-400/10"
                                      : ""
                                  }`}
                                >
                                  {
                                    step.icon
                                  }
                                </div>

                                <p
                                  className={`text-[11px] md:text-sm mt-3 ${
                                    completed
                                      ? "text-white font-semibold"
                                      : "text-zinc-500"
                                  }`}
                                >
                                  {
                                    step.label
                                  }
                                </p>

                              </div>
                            );
                          }
                        )}

                      </div>

                    </div>

                  </div>
                  {/* VIEW ORDER DETAILS */}

                <div className="border-t border-zinc-800 p-6">
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-block bg-white text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
                  >
                    View Order Details
                  </Link>
                </div>
                  {/* DELIVERY ADDRESS */}

                  <div className="border-t border-zinc-800 p-6">

                    <p className="text-zinc-400 text-sm">
                      Delivery Address
                    </p>

                    <p className="mt-2 font-medium">
                      {
                        order.full_name
                      }
                    </p>

                    <p className="text-zinc-400 text-sm mt-1">
                      {
                        order.address
                      }
                    </p>

                    <p className="text-zinc-400 text-sm">
                      {order.city} -{" "}
                      {order.pincode}
                    </p>

                    <p className="text-zinc-400 text-sm mt-1">
                      📞{" "}
                      {order.phone}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        )}

      </div>

    </main>
  );
}