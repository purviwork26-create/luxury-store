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

type Customer = {
  user_id: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  orders_count: number;
  total_spent: number;
  last_order_date: string;
};

export default function AdminCustomersPage() {
  const { user, loading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const isAdmin =
    user?.email === "hpnrajvi789@gmail.com";

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadCustomers();
    }
  }, [authLoading, isAdmin]);

  async function loadCustomers() {
    setLoading(true);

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
        "ADMIN CUSTOMERS LOAD ERROR:",
        error
      );

      setOrders([]);
      setCustomers([]);
      setLoading(false);
      return;
    }

    const orderData = (data || []) as Order[];

    setOrders(orderData);

    const customerMap = new Map<string, Customer>();

    orderData.forEach((order) => {
      const existingCustomer =
        customerMap.get(order.user_id);

      if (!existingCustomer) {
        customerMap.set(order.user_id, {
          user_id: order.user_id,
          full_name: order.full_name || "Unknown Customer",
          phone: order.phone || "-",
          address: order.address || "-",
          city: order.city || "-",
          pincode: order.pincode || "-",
          orders_count: 1,
          total_spent: Number(order.total || 0),
          last_order_date: order.created_at,
        });
      } else {
        existingCustomer.orders_count += 1;

        existingCustomer.total_spent += Number(
          order.total || 0
        );

        if (
          new Date(order.created_at).getTime() >
          new Date(
            existingCustomer.last_order_date
          ).getTime()
        ) {
          existingCustomer.last_order_date =
            order.created_at;

          existingCustomer.full_name =
            order.full_name || existingCustomer.full_name;

          existingCustomer.phone =
            order.phone || existingCustomer.phone;

          existingCustomer.address =
            order.address || existingCustomer.address;

          existingCustomer.city =
            order.city || existingCustomer.city;

          existingCustomer.pincode =
            order.pincode ||
            existingCustomer.pincode;
        }
      }
    });

    setCustomers(
      Array.from(customerMap.values())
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

  const filteredCustomers =
    customers.filter((customer) => {
      const searchText = search
        .toLowerCase()
        .trim();

      if (!searchText) {
        return true;
      }

      return (
        customer.full_name
          .toLowerCase()
          .includes(searchText) ||
        customer.phone
          .toLowerCase()
          .includes(searchText) ||
        customer.address
          .toLowerCase()
          .includes(searchText) ||
        customer.city
          .toLowerCase()
          .includes(searchText) ||
        customer.pincode
          .toLowerCase()
          .includes(searchText) ||
        customer.user_id
          .toLowerCase()
          .includes(searchText) ||
        String(customer.orders_count)
          .includes(searchText) ||
        String(customer.total_spent)
          .includes(searchText)
      );
    });

  const totalSales = orders.reduce(
    (sum, order) =>
      sum + Number(order.total || 0),
    0
  );

  const customersWithOrders =
    customers.filter(
      (customer) => customer.orders_count > 0
    ).length;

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
              Customers
            </h1>

            <p className="text-zinc-400 mt-2">
              View and manage your store customers
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search customers..."
              className="w-full md:w-72 bg-zinc-800 border border-zinc-700 rounded-full px-5 py-3 text-white outline-none focus:border-yellow-400"
            />

            <button
              type="button"
              onClick={loadCustomers}
              className="border border-zinc-700 px-5 py-3 rounded-full font-semibold hover:bg-zinc-800 transition"
            >
              Refresh
            </button>

          </div>
        </div>

        {/* SUMMARY */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <p className="text-yellow-400 text-sm font-semibold">
              Total Customers
            </p>

            <p className="text-3xl font-bold mt-2">
              {customers.length}
            </p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <p className="text-yellow-400 text-sm font-semibold">
              Customers With Orders
            </p>

            <p className="text-3xl font-bold mt-2">
              {customersWithOrders}
            </p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <p className="text-yellow-400 text-sm font-semibold">
              Total Sales
            </p>

            <p className="text-3xl font-bold mt-2">
              ₹
              {totalSales.toLocaleString(
                "en-IN"
              )}
            </p>
          </div>

        </div>

        {/* CUSTOMER LIST */}

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">

          <div className="p-6 border-b border-zinc-800">

            <h2 className="text-2xl font-bold text-yellow-400">
              All Customers
            </h2>

            <p className="text-zinc-500 text-sm mt-1">
              {filteredCustomers.length} customer
              {filteredCustomers.length !== 1
                ? "s"
                : ""}
            </p>

          </div>

          {loading ? (
            <div className="p-10 text-center text-zinc-400">
              Loading customers...
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-10 text-center text-zinc-400">
              {search
                ? "No customers found for your search."
                : "No customers found."}
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">

              {filteredCustomers.map(
                (customer) => (
                  <div
                    key={customer.user_id}
                    className="p-6"
                  >

                    <div className="flex flex-col xl:flex-row xl:items-center gap-6">

                      {/* CUSTOMER INFO */}

                      <div className="flex-1 min-w-0">

                        <h3 className="text-xl font-bold">
                          {customer.full_name}
                        </h3>

                        <div className="space-y-1 text-sm text-zinc-400 mt-3">

                          <p>
                            📞 {customer.phone}
                          </p>

                          <p>
                            📍 {customer.address},{" "}
                            {customer.city} -{" "}
                            {customer.pincode}
                          </p>

                        </div>

                        <p className="text-xs text-zinc-600 mt-3 break-all">
                          Customer ID:{" "}
                          {customer.user_id}
                        </p>

                      </div>

                      {/* ORDERS */}

                      <div className="min-w-[120px]">

                        <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
                          Orders
                        </p>

                        <p className="text-2xl font-bold">
                          {customer.orders_count}
                        </p>

                      </div>

                      {/* TOTAL SPENT */}

                      <div className="min-w-[150px]">

                        <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
                          Total Spent
                        </p>

                        <p className="text-xl font-bold text-yellow-400">
                          ₹
                          {customer.total_spent.toLocaleString(
                            "en-IN"
                          )}
                        </p>

                      </div>

                      {/* LAST ORDER */}

                      <div className="min-w-[180px]">

                        <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">
                          Last Order
                        </p>

                        <p className="text-sm text-zinc-300">
                          {formatDate(
                            customer.last_order_date
                          )}
                        </p>

                      </div>

                    </div>

                  </div>
                )
              )}

            </div>
          )}

        </div>

      </div>
    </main>
  );
}