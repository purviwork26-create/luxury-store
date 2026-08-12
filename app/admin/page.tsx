"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

type Stats = {
  sales: number;
  orders: number;
  customers: number;
  products: number;
  pendingOrders: number;
  lowStock: number;
  activeCoupons: number;
  pendingReviews: number;
};

type RecentOrder = {
  id: string;
  full_name: string;
  total: number;
  payment_status: string | null;
  order_status: string | null;
  created_at: string;
};

const adminLinks = [
  { name: "Dashboard", href: "/admin" },
  { name: "Products", href: "/admin/products" },
  { name: "Orders", href: "/admin/orders" },
  { name: "Customers", href: "/admin/customers" },
  { name: "Analysis", href: "/admin/analysis" },
  { name: "Coupons", href: "/admin/coupons" },
  { name: "Reviews", href: "/admin/reviews" },
  { name: "Banners", href: "/admin/banners" },
  { name: "Notifications", href: "/admin/notifications" },
  { name: "Settings", href: "/admin/settings" },
];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();

  const [stats, setStats] = useState<Stats>({
    sales: 0,
    orders: 0,
    customers: 0,
    products: 0,
    pendingOrders: 0,
    lowStock: 0,
    activeCoupons: 0,
    pendingReviews: 0,
  });

  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin =
    user?.email === "hpnrajvi789@gmail.com";

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadDashboard();
    }
  }, [authLoading, isAdmin]);

  async function loadDashboard() {
    setLoading(true);

    const [
      ordersResult,
      customersResult,
      productsResult,
      couponsResult,
      reviewsResult,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, full_name, total, payment_status, order_status, created_at"
        )
        .order("created_at", { ascending: false }),

      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true }),

      supabase
        .from("products")
        .select("id, stock"),

      supabase
        .from("coupons")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),

      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("is_approved", false),
    ]);

    const orders = ordersResult.data || [];

    if (ordersResult.error) {
      console.error(
        "DASHBOARD ORDERS ERROR:",
        ordersResult.error
      );
    }

    if (customersResult.error) {
      console.error(
        "DASHBOARD CUSTOMERS ERROR:",
        customersResult.error
      );
    }

    if (productsResult.error) {
      console.error(
        "DASHBOARD PRODUCTS ERROR:",
        productsResult.error
      );
    }

    if (couponsResult.error) {
      console.error(
        "DASHBOARD COUPONS ERROR:",
        couponsResult.error
      );
    }

    if (reviewsResult.error) {
      console.error(
        "DASHBOARD REVIEWS ERROR:",
        reviewsResult.error
      );
    }

    const paidOrders = orders.filter(
      (order) =>
        order.payment_status === "paid"
    );

    const sales = paidOrders.reduce(
      (sum, order) =>
        sum + Number(order.total || 0),
      0
    );

    const pendingOrders = orders.filter(
      (order) =>
        !order.order_status ||
        ![
          "delivered",
          "cancelled",
        ].includes(order.order_status)
    ).length;

    const products = productsResult.data || [];

    const lowStock = products.filter(
      (product) =>
        Number(product.stock || 0) <= 5
    ).length;

    setStats({
      sales,
      orders: orders.length,
      customers: customersResult.count || 0,
      products: products.length,
      pendingOrders,
      lowStock,
      activeCoupons: couponsResult.count || 0,
      pendingReviews: reviewsResult.count || 0,
    });

    setRecentOrders(
      orders.slice(0, 5) as RecentOrder[]
    );

    setLoading(false);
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

  function formatStatus(status: string | null) {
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
    <main className="min-h-screen bg-black text-white">
        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-10">
          <div>
            <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-2">
              LUXERY ADMIN
            </p>

            <h1 className="text-4xl md:text-5xl font-bold">
              Dashboard
            </h1>

            <p className="text-zinc-400 mt-2">
              Store overview and recent activity
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className="border border-zinc-700 px-5 py-3 rounded-full text-sm font-semibold hover:bg-zinc-800 transition"
          >
            Refresh Dashboard
          </button>
        </div>

        {/* STATS */}

        {loading ? (
          <div className="py-20 text-center text-zinc-400">
            Loading dashboard...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-500 text-sm">
                  Total Sales
                </p>

                <p className="text-3xl font-bold text-yellow-400 mt-3">
                  ₹{stats.sales.toLocaleString("en-IN")}
                </p>

                <p className="text-xs text-zinc-500 mt-2">
                  Paid orders
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-500 text-sm">
                  Total Orders
                </p>

                <p className="text-3xl font-bold mt-3">
                  {stats.orders}
                </p>

                <Link
                  href="/admin/orders"
                  className="text-xs text-yellow-400 mt-2 inline-block hover:underline"
                >
                  View orders →
                </Link>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-500 text-sm">
                  Customers
                </p>

                <p className="text-3xl font-bold mt-3">
                  {stats.customers}
                </p>

                <Link
                  href="/admin/customers"
                  className="text-xs text-yellow-400 mt-2 inline-block hover:underline"
                >
                  View customers →
                </Link>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-500 text-sm">
                  Products
                </p>

                <p className="text-3xl font-bold mt-3">
                  {stats.products}
                </p>

                <Link
                  href="/admin/products"
                  className="text-xs text-yellow-400 mt-2 inline-block hover:underline"
                >
                  Manage products →
                </Link>
              </div>
            </div>

            {/* ALERTS */}

            <div className="grid md:grid-cols-4 gap-4 mt-5">
              <Link
                href="/admin/orders"
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-yellow-400 transition"
              >
                <p className="text-zinc-500 text-sm">
                  Pending Orders
                </p>

                <p className="text-2xl font-bold mt-2">
                  {stats.pendingOrders}
                </p>
              </Link>

              <Link
                href="/admin/products"
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-yellow-400 transition"
              >
                <p className="text-zinc-500 text-sm">
                  Low Stock
                </p>

                <p className="text-2xl font-bold mt-2">
                  {stats.lowStock}
                </p>
              </Link>

              <Link
                href="/admin/coupons"
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-yellow-400 transition"
              >
                <p className="text-zinc-500 text-sm">
                  Active Coupons
                </p>

                <p className="text-2xl font-bold mt-2">
                  {stats.activeCoupons}
                </p>
              </Link>

              <Link
                href="/admin/reviews"
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 hover:border-yellow-400 transition"
              >
                <p className="text-zinc-500 text-sm">
                  Pending Reviews
                </p>

                <p className="text-2xl font-bold mt-2">
                  {stats.pendingReviews}
                </p>
              </Link>
            </div>

            {/* RECENT ORDERS */}

            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden mt-8">
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">
                    Recent Orders
                  </h2>

                  <p className="text-zinc-500 text-sm mt-1">
                    Latest customer orders
                  </p>
                </div>

                <Link
                  href="/admin/orders"
                  className="text-yellow-400 text-sm font-semibold hover:underline"
                >
                  View All →
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="p-10 text-center text-zinc-500">
                  No orders found.
                </div>
              ) : (
                <div className="divide-y divide-zinc-800">
                  {recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-5 flex flex-col md:flex-row md:items-center gap-4"
                    >
                      <div className="flex-1">
                        <p className="font-semibold">
                          {order.full_name}
                        </p>

                        <p className="text-xs text-zinc-500 mt-1">
                          #{order.id.slice(0, 8)} ·{" "}
                          {formatDate(order.created_at)}
                        </p>
                      </div>

                      <div className="text-sm">
                        <span
                          className={`px-3 py-1.5 rounded-full ${
                            order.payment_status === "paid"
                              ? "bg-green-950 text-green-400"
                              : "bg-yellow-950 text-yellow-400"
                          }`}
                        >
                          {order.payment_status || "Pending"}
                        </span>
                      </div>

                      <div className="text-sm text-zinc-400">
                        {formatStatus(
                          order.order_status
                        )}
                      </div>

                      <div className="font-bold text-yellow-400">
                        ₹
                        {Number(
                          order.total
                        ).toLocaleString("en-IN")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
    </main>
  );
}