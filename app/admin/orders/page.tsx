"use client";

import { useEffect, useState } from "react";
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
  status: string | null;
  payment_status: string | null;
  order_status: string | null;
  created_at: string;
};

const ORDER_STATUSES = [
  "confirmed",
  "processing",
  "dispatched",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const { user, loading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingOrderId, setUpdatingOrderId] =
    useState<string | null>(null);

  const isAdmin =
    user?.email === "hpnrajvi789@gmail.com";

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadOrders();
    }
  }, [authLoading, isAdmin]);

  async function loadOrders() {
    setOrdersLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        id,
        user_id,
        full_name,
        phone,
        address,
        city,
        pincode,
        total,
        status,
        payment_status,
        order_status,
        created_at
        `
      )
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error(
        "ADMIN ORDERS LOAD ERROR:",
        error
      );

      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrders(data || []);
    setOrdersLoading(false);
  }

  const filteredOrders = orders.filter((order) => {
  const searchText = search.toLowerCase().trim();

  return (
    order.id?.toLowerCase().includes(searchText) ||
    order.user_id?.toLowerCase().includes(searchText) ||
    order.full_name?.toLowerCase().includes(searchText) ||
    order.phone?.toLowerCase().includes(searchText) ||
    order.address?.toLowerCase().includes(searchText) ||
    order.city?.toLowerCase().includes(searchText) ||
    order.pincode?.toLowerCase().includes(searchText) ||
    order.payment_status?.toLowerCase().includes(searchText) ||
    order.order_status?.toLowerCase().includes(searchText) ||
    order.status?.toLowerCase().includes(searchText) ||
    String(order.total).includes(searchText)
  );
});

  async function updateOrderStatus(
    orderId: string,
    newStatus: string
  ) {
    setUpdatingOrderId(orderId);

    const { error } = await supabase
      .from("orders")
      .update({
        order_status: newStatus,
      })
      .eq("id", orderId);

    if (error) {
      console.error(
        "ORDER STATUS UPDATE ERROR:",
        error
      );

      alert(
        "Unable to update order status. Check console."
      );

      setUpdatingOrderId(null);
      return;
    }

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              order_status: newStatus,
            }
          : order
      )
    );

    setUpdatingOrderId(null);
  }

  function formatOrderStatus(
    status: string | null
  ) {
    if (!status) {
      return "Confirmed";
    }

    return status
      .split("_")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ");
  }

  function formatPaymentStatus(
    status: string | null
  ) {
    if (!status) {
      return "Pending";
    }

    return (
      status.charAt(0).toUpperCase() +
      status.slice(1)
    );
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  if (authLoading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        Loading admin...
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">
            Access Denied
          </h1>

          <p className="text-zinc-400">
            You are not authorized to access this page.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-10">

          <div>
            <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-2">
              LUXERY
            </p>

            <h1 className="text-4xl md:text-5xl font-bold">
              Orders
            </h1>

            <p className="text-zinc-400 mt-2">
              Manage customer orders and delivery status
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
  <input
    type="text"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search orders..."
    className="w-full md:w-64 bg-zinc-800 border border-zinc-700 rounded-full px-5 py-3 text-white outline-none focus:border-yellow-400"
  />

  <button
    type="button"
    onClick={loadOrders}
    className="border border-zinc-700 px-5 py-3 rounded-full font-semibold hover:bg-zinc-800 transition"
  >
    Refresh Orders
  </button>
</div>
        </div>

       {/* SUMMARY */}

<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4 mb-8">

  {/* TOTAL ORDERS */}

  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
    <p className="text-yellow-400 text-sm font-semibold">
      Total Orders
    </p>

    <p className="text-3xl font-bold mt-2">
      {orders.filter(
        (order) => order.order_status !== "cancelled"
        ).length}
    </p>
  </div>

  {/* ORDER STATUS COUNTS */}

  {ORDER_STATUSES.map((status) => {
    const count = orders.filter(
      (order) =>
        (order.order_status || "confirmed") === status
    ).length;

    return (
      <div
        key={status}
        className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5"
      >
        <p className="text-yellow-400 text-sm font-semibold">
          {formatOrderStatus(status)}
        </p>

        <p className="text-3xl font-bold mt-2">
          {count}
        </p>
      </div>
    );
  })}

</div>
        {/* ORDERS */}

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">

          {ordersLoading ? (
            <div className="p-10 text-center text-zinc-400">
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
  <div className="p-10 text-center text-zinc-400">
    {search
      ? "No orders found for your search."
      : "No orders found."}
  </div>
) : (
            <div className="divide-y divide-zinc-800">

              {filteredOrders.map((order) => (

                <div
                  key={order.id}
                  className="p-6"
                >

                  <div className="flex flex-col lg:flex-row lg:items-start gap-6">

                    {/* CUSTOMER */}

                    <div className="flex-1">

                      <div className="flex flex-wrap items-center gap-3 mb-3">

                        <h2 className="text-xl font-bold">
                          {order.full_name}
                        </h2>

                        <span className="text-xs text-zinc-500">
                          #{order.id.slice(0, 8)}
                        </span>

                      </div>

                      <div className="space-y-1 text-sm text-zinc-400">

                        <p>
                          📞 {order.phone}
                        </p>

                        <p>
                          📍 {order.address},{" "}
                          {order.city} -{" "}
                          {order.pincode}
                        </p>

                        <p>
                          📅{" "}
                          {formatDate(
                            order.created_at
                          )}
                        </p>

                      </div>

                    </div>

                    {/* PAYMENT */}

                    <div className="min-w-[150px]">

                      <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
                        Payment
                      </p>

                      <span
                        className={`inline-flex px-3 py-1.5 rounded-full text-sm font-semibold ${
                          order.payment_status ===
                          "paid"
                            ? "bg-green-950 text-green-400"
                            : order.payment_status ===
                              "failed"
                            ? "bg-red-950 text-red-400"
                            : "bg-yellow-950 text-yellow-400"
                        }`}
                      >
                        {formatPaymentStatus(
                          order.payment_status
                        )}
                      </span>

                    </div>

                    {/* TOTAL */}

                    <div className="min-w-[130px]">

                      <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
                        Total
                      </p>

                      <p className="text-xl font-bold text-yellow-400">
                        ₹
                        {Number(
                          order.total
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </p>

                    </div>

                    {/* STATUS */}

                    <div className="min-w-[220px]">

                      <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
                        Order Status
                      </p>

                      <select
                        value={
                          order.order_status ||
                          "confirmed"
                        }
                        disabled={
                          updatingOrderId ===
                          order.id
                        }
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value
                          )
                        }
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400 disabled:opacity-50"
                      >

                        {ORDER_STATUSES.map(
                          (status) => (

                            <option
                              key={status}
                              value={status}
                            >
                              {formatOrderStatus(
                                status
                              )}
                            </option>

                          )
                        )}

                      </select>

                      {updatingOrderId ===
                        order.id && (
                        <p className="text-xs text-yellow-400 mt-2">
                          Updating...
                        </p>
                      )}

                    </div>

                  </div>

                </div>

              ))}

            </div>
          )}

        </div>

      </div>
    </main>
  );
}