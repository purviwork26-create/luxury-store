"use client";
export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../lib/supabase";

type Order = {
  id: string;
  total: number;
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
};

type Product = {
  id: string;
  name: string;
};

export default function AdminAnalysisPage() {
  const { user, loading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const isAdmin =
    user?.email === "hpnrajvi789@gmail.com";

  useEffect(() => {
  if (authLoading) return;
  if (!isAdmin) return;

  loadAnalysis();
}, [authLoading, isAdmin]);
  async function loadAnalysis() {
    setLoading(true);

    const [
      ordersResponse,
      orderItemsResponse,
      productsResponse,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "id,total,payment_status,order_status,created_at"
        )
        .order("created_at", {
          ascending: false,
        }),

      supabase
        .from("order_items")
        .select(
          "id,order_id,product_id,quantity,price,size"
        ),

      supabase
        .from("products")
        .select("id,name"),
    ]);

    if (ordersResponse.error) {
      console.error(
        "ANALYSIS ORDERS LOAD ERROR:",
        ordersResponse.error
      );
    }

    if (orderItemsResponse.error) {
      console.error(
        "ANALYSIS ORDER ITEMS LOAD ERROR:",
        orderItemsResponse.error
      );
    }

    if (productsResponse.error) {
      console.error(
        "ANALYSIS PRODUCTS LOAD ERROR:",
        productsResponse.error
      );
    }

    setOrders(ordersResponse.data || []);
    setOrderItems(orderItemsResponse.data || []);
    setProducts(productsResponse.data || []);

    setLoading(false);
  }

  const paidOrders = orders.filter(
    (order) =>
      order.payment_status === "paid" &&
      order.order_status !== "cancelled"
  );

  const totalSales = paidOrders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const totalOrders = orders.filter(
    (order) => order.order_status !== "cancelled"
  ).length;

  const totalProductsSold = orderItems.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0),
    0
  );

  const averageOrderValue =
    paidOrders.length > 0
      ? totalSales / paidOrders.length
      : 0;

  const deliveredOrders = orders.filter(
    (order) => order.order_status === "delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.order_status === "cancelled"
  ).length;

  const pendingPayments = orders.filter(
    (order) =>
      order.payment_status !== "paid" &&
      order.order_status !== "cancelled"
  ).length;

  const failedPayments = orders.filter(
    (order) => order.payment_status === "failed"
  ).length;

  const productSales = products
  .flatMap((product) => {
    const items = orderItems.filter(
      (item) =>
        item.product_id === product.id
    );

    const groupedBySize: {
      [key: string]: {
        size: string;
        quantity: number;
        price: number;
        sales: number;
      };
    } = {};

    items.forEach((item) => {
      const size = item.size || "Default";

      if (!groupedBySize[size]) {
        groupedBySize[size] = {
          size,
          quantity: 0,
          price: Number(item.price || 0),
          sales: 0,
        };
      }

      groupedBySize[size].quantity +=
        Number(item.quantity || 0);

      groupedBySize[size].sales +=
        Number(item.price || 0) *
        Number(item.quantity || 0);
    });

    return Object.values(groupedBySize).map(
      (item) => ({
        id: `${product.id}-${item.size}`,
        name: product.name,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
        sales: item.sales,
      })
    );
  })
  .filter((product) => {
    const searchText =
      search.toLowerCase().trim();

    return (
      product.name
        .toLowerCase()
        .includes(searchText) ||
      product.size
        .toLowerCase()
        .includes(searchText)
    );
  })
  .sort(
    (a, b) => b.quantity - a.quantity
  );
  const recentOrders = orders.slice(0, 10);

  function formatStatus(
    status: string | null
  ) {
    if (!status) {
      return "Pending";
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

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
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
              Sales & Analysis
            </h1>

            <p className="text-zinc-400 mt-2">
              Track your store performance and business growth
            </p>
          </div>

          <button
            type="button"
            onClick={loadAnalysis}
            className="border border-zinc-700 px-5 py-3 rounded-full font-semibold hover:bg-zinc-800 transition"
          >
            Refresh Analysis
          </button>

        </div>

        {/* LOADING */}

        {loading ? (

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-400">
            Loading analysis...
          </div>

        ) : (

          <>

            {/* MAIN STATS */}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Total Sales
                </p>

                <p className="text-3xl font-bold text-yellow-400 mt-2">
                  ₹{totalSales.toLocaleString("en-IN")}
                </p>

                <p className="text-xs text-zinc-500 mt-2">
                  Paid orders only
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Total Orders
                </p>

                <p className="text-3xl font-bold mt-2">
                  {totalOrders}
                </p>

                <p className="text-xs text-zinc-500 mt-2">
                  Excluding cancelled
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Products Sold
                </p>

                <p className="text-3xl font-bold mt-2">
                  {totalProductsSold}
                </p>

                <p className="text-xs text-zinc-500 mt-2">
                  Total quantity
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Average Order Value
                </p>

                <p className="text-3xl font-bold mt-2">
                  ₹
                  {Math.round(
                    averageOrderValue
                  ).toLocaleString("en-IN")}
                </p>

                <p className="text-xs text-zinc-500 mt-2">
                  Per paid order
                </p>
              </div>

            </div>

            {/* ORDER STATUS */}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Delivered
                </p>

                <p className="text-3xl font-bold text-green-400 mt-2">
                  {deliveredOrders}
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Cancelled
                </p>

                <p className="text-3xl font-bold text-red-400 mt-2">
                  {cancelledOrders}
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Pending Payments
                </p>

                <p className="text-3xl font-bold text-yellow-400 mt-2">
                  {pendingPayments}
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                <p className="text-zinc-400 text-sm">
                  Failed Payments
                </p>

                <p className="text-3xl font-bold text-red-400 mt-2">
                  {failedPayments}
                </p>
              </div>

            </div>

            {/* BEST SELLING PRODUCTS */}

<div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden mb-8">

  <div className="p-6 border-b border-zinc-800">

    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

      <div>
        <h2 className="text-2xl font-bold text-yellow-400">
          Best Selling Products
        </h2>

        <p className="text-zinc-500 text-sm mt-1">
          Products ranked by quantity sold
        </p>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        placeholder="Search product or size..."
        className="w-full md:w-72 bg-zinc-800 border border-zinc-700 rounded-full px-5 py-3 text-white outline-none focus:border-yellow-400"
      />

    </div>

  </div>

  {productSales.length === 0 ? (

    <div className="p-10 text-center text-zinc-500">
      {search
        ? "No products found for your search."
        : "No product sales data available yet."}
    </div>

  ) : (

    <div className="divide-y divide-zinc-800">

      {productSales
        .slice(0, 20)
        .map((product, index) => (

          <div
            key={product.id}
            className="p-5"
          >

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">

              {/* PRODUCT */}

              <div className="flex items-center gap-4">

                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-yellow-400 flex-shrink-0">
                  {index + 1}
                </div>

                <div>
                  <p className="font-semibold">
                    {product.name}
                  </p>

                  <p className="text-sm text-zinc-500 mt-1">
                    Size: {product.size}
                  </p>
                </div>

              </div>

              {/* SIZE */}

              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
                  Size
                </p>

                <p className="font-semibold">
                  {product.size}
                </p>
              </div>

              {/* UNITS SOLD */}

              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
                  Units Sold
                </p>

                <p className="font-semibold">
                  {product.quantity}
                </p>
              </div>

              {/* PER UNIT PRICE */}

              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
                  Per Unit Price
                </p>

                <p className="font-semibold text-yellow-400">
                  ₹
                  {product.price.toLocaleString(
                    "en-IN"
                  )}
                </p>
              </div>

              {/* TOTAL SALES */}

              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
                  Total Sales
                </p>

                <p className="font-semibold text-green-400">
                  ₹
                  {product.sales.toLocaleString(
                    "en-IN"
                  )}
                </p>
              </div>

            </div>

          </div>

        ))}

    </div>

  )}

</div>

            {/* RECENT ORDERS */}

            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">

              <div className="p-6 border-b border-zinc-800">

                <h2 className="text-2xl font-bold text-yellow-400">
                  Recent Orders
                </h2>

                <p className="text-zinc-500 text-sm mt-1">
                  Latest orders from your store
                </p>

              </div>

              {recentOrders.length === 0 ? (

                <div className="p-10 text-center text-zinc-500">
                  No orders available.
                </div>

              ) : (

                <div className="divide-y divide-zinc-800">

                  {recentOrders.map(
                    (order) => (

                      <div
                        key={order.id}
                        className="p-5 flex flex-col md:flex-row md:items-center gap-4"
                      >

                        <div className="flex-1">

                          <p className="font-semibold">
                            Order #{order.id.slice(0, 8)}
                          </p>

                          <p className="text-sm text-zinc-500 mt-1">
                            {formatDate(
                              order.created_at
                            )}
                          </p>

                        </div>

                        <div>
                          <p className="text-yellow-400 font-semibold">
                            ₹
                            {Number(
                              order.total
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        </div>

                        <div>
                          <span className="px-3 py-1.5 rounded-full bg-zinc-800 text-sm">
                            {formatStatus(
                              order.order_status
                            )}
                          </span>
                        </div>

                        <div>
                          <span
                            className={`px-3 py-1.5 rounded-full text-sm ${
                              order.payment_status ===
                              "paid"
                                ? "bg-green-950 text-green-400"
                                : "bg-yellow-950 text-yellow-400"
                            }`}
                          >
                            {formatStatus(
                              order.payment_status
                            )}
                          </span>
                        </div>

                      </div>

                    )
                  )}

                </div>

              )}

            </div>

          </>

        )}

      </div>
    </main>
  );
}