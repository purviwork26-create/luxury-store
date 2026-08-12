"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../lib/supabase";

type Order = {
  id: string;
  user_id: string;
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

type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  size: string | null;
  created_at: string;
};

type Product = {
  id: string;
  name: string;
  image: string | null;
};

type OrderItemWithProduct = OrderItem & {
  product: Product | null;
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

export default function OrderDetailsPage() {
  const params = useParams();
  const { user, loading: authLoading } = useAuth();

  const orderId = params?.id as string;

  const [order, setOrder] =
    useState<Order | null>(null);

  const [items, setItems] =
    useState<OrderItemWithProduct[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  useEffect(() => {
    async function loadOrderDetails() {
      if (authLoading) return;

      if (!user) {
        setLoading(false);
        return;
      }

      if (!orderId) {
        setLoading(false);
        setErrorMessage("Invalid order.");
        return;
      }

      setLoading(true);
      setErrorMessage("");

      const {
        data: orderData,
        error: orderError,
      } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single();

      if (orderError) {
        console.error(
          "ORDER DETAILS ERROR:",
          orderError
        );

        setOrder(null);
        setLoading(false);
        setErrorMessage(
          "Unable to load this order."
        );
        return;
      }

      setOrder(orderData);

      const {
        data: itemData,
        error: itemError,
      } = await supabase
        .from("order_items")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", {
          ascending: true,
        });

      if (itemError) {
        console.error(
          "ORDER ITEMS ERROR:",
          itemError
        );

        setItems([]);
        setLoading(false);
        return;
      }

      const rawItems =
        (itemData || []) as OrderItem[];

      const productIds = [
        ...new Set(
          rawItems.map(
            (item) => item.product_id
          )
        ),
      ];

      let products: Product[] = [];

      if (productIds.length > 0) {
        const {
          data: productData,
          error: productError,
        } = await supabase
          .from("products")
          .select("id, name, image")
          .in("id", productIds);

        if (productError) {
          console.error(
            "PRODUCTS ERROR:",
            productError
          );
        } else {
          products =
            (productData || []) as Product[];
        }
      }

      const combinedItems =
        rawItems.map((item) => ({
          ...item,
          product:
            products.find(
              (product) =>
                product.id ===
                item.product_id
            ) || null,
        }));

      setItems(combinedItems);
      setLoading(false);
    }

    loadOrderDetails();
  }, [user, authLoading, orderId]);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">
          Loading order details...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-6xl mb-6">
            🔐
          </div>

          <h1 className="text-4xl font-bold mb-4">
            Please Login
          </h1>

          <p className="text-zinc-400 mb-8">
            Login to view your order.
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

  if (!order) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <div className="text-6xl mb-6">
            📦
          </div>

          <h1 className="text-3xl font-bold mb-4">
            Order Not Found
          </h1>

          <p className="text-zinc-400 mb-8">
            {errorMessage ||
              "This order could not be found."}
          </p>

          <Link
            href="/orders"
            className="inline-block bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
          >
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  const currentStatus =
    normalizeStatus(order.order_status);

  const currentIndex =
    getStatusIndex(currentStatus);

  const currentStep =
    ORDER_STEPS[currentIndex];

  const paymentLabel =
    getPaymentLabel(
      order.payment_status,
      order.status
    );

  return (
    <main className="min-h-screen bg-black text-white py-12">
      <div className="max-w-5xl mx-auto px-6">

        {/* BACK */}

        <Link
          href="/orders"
          className="inline-flex items-center text-zinc-400 hover:text-white mb-8 transition"
        >
          ← Back to My Orders
        </Link>

        {/* HEADER */}

        <div className="mb-8">
          <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-2">
            Order Details
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            Your Order
          </h1>

          <p className="text-zinc-500 text-sm mt-3 break-all">
            Order ID: {order.id}
          </p>

          <p className="text-zinc-500 text-sm mt-1">
            {new Date(
              order.created_at
            ).toLocaleString("en-IN")}
          </p>
        </div>

        {/* STATUS + PAYMENT */}

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 mb-6">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-wider">
                Current Status
              </p>

              <h2 className="text-2xl font-bold mt-2">
                {currentStep?.label ||
                  "Confirmed"}
              </h2>
            </div>

            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-wider">
                Payment
              </p>

              <span
                className={`inline-flex mt-2 px-4 py-2 rounded-full text-sm font-semibold ${
                  paymentLabel === "Paid"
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

            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-wider">
                Total
              </p>

              <p className="text-2xl font-bold mt-2 text-yellow-400">
                ₹
                {Number(
                  order.total
                ).toLocaleString("en-IN")}
              </p>
            </div>

          </div>

          {/* TRACKING */}

          <div className="mt-10">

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
                  (step, index) => {

                    const completed =
                      index <=
                      currentIndex;

                    const current =
                      index ===
                      currentIndex;

                    return (
                      <div
                        key={step.key}
                        className="flex flex-col items-center text-center"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 text-sm ${
                            completed
                              ? "bg-yellow-400 border-yellow-400 text-black"
                              : "bg-zinc-900 border-zinc-700 text-zinc-500"
                          } ${
                            current
                              ? "ring-4 ring-yellow-400/10"
                              : ""
                          }`}
                        >
                          {step.icon}
                        </div>

                        <p
                          className={`text-[10px] md:text-sm mt-3 ${
                            completed
                              ? "text-white font-semibold"
                              : "text-zinc-500"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    );
                  }
                )}

              </div>

            </div>

          </div>

        </div>

        {/* PRODUCTS */}

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden mb-6">

          <div className="p-6 border-b border-zinc-800">
            <h2 className="text-xl font-bold">
              Ordered Products
            </h2>
          </div>

          {items.length === 0 ? (
            <div className="p-6 text-zinc-400">
              No product information found.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">

              {items.map((item) => (

                <div
                  key={item.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center gap-5"
                >

                  {item.product?.image ? (
                    <img
                      src={item.product.image}
                      alt={
                        item.product.name ||
                        "Product"
                      }
                      className="w-24 h-24 rounded-2xl object-cover border border-zinc-800"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-2xl bg-zinc-800 flex items-center justify-center text-3xl">
                      🌸
                    </div>
                  )}

                  <div className="flex-1">

                    <h3 className="text-lg font-semibold">
                      {item.product?.name ||
                        "Product"}
                    </h3>


                      <p className="text-zinc-500 text-sm mt-1">
                          Size:{" "}
                          <span className="text-yellow-400">
                            {item.size || "Standard"}
                          </span>
                        </p>

                        <p className="text-zinc-500 text-sm">
                          Quantity:{" "}
                          {item.quantity}
                        </p>

                        <p className="text-zinc-500 text-sm">
                          Price: ₹
                          {Number(
                            item.price
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>

                  </div>

                  <div className="text-left sm:text-right">

                    <p className="text-zinc-500 text-sm">
                      Item Total
                    </p>

                    <p className="text-xl font-bold text-yellow-400 mt-1">
                      ₹
                      {(
                        Number(
                          item.price
                        ) *
                        Number(
                          item.quantity
                        )
                      ).toLocaleString(
                        "en-IN"
                      )}
                    </p>

                  </div>

                </div>

              ))}

            </div>
          )}

        </div>

        {/* DELIVERY ADDRESS */}

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">

          <h2 className="text-xl font-bold mb-5">
            Delivery Address
          </h2>

          <p className="font-medium">
            {order.full_name}
          </p>

          <p className="text-zinc-400 text-sm mt-2">
            {order.address}
          </p>

          <p className="text-zinc-400 text-sm">
            {order.city} -{" "}
            {order.pincode}
          </p>

          <p className="text-zinc-400 text-sm mt-2">
            📞 {order.phone}
          </p>

        </div>

      </div>
    </main>
  );
}