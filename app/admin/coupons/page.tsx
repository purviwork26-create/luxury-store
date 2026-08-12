"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../lib/supabase";

type Coupon = {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  minimum_order_amount: number;
  maximum_discount: number | null;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
};

const emptyForm = {
  code: "",
  discount_type: "percentage" as "percentage" | "fixed",
  discount_value: "",
  minimum_order_amount: "",
  maximum_discount: "",
  starts_at: "",
  expires_at: "",
  is_active: true,
};

export default function AdminCouponsPage() {
  const { user, loading: authLoading } = useAuth();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] =
    useState<Coupon | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const isAdmin =
    user?.email === "hpnrajvi789@gmail.com";

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadCoupons();
    }
  }, [authLoading, isAdmin]);

  async function loadCoupons() {
    setLoading(true);

    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error("COUPONS LOAD ERROR:", error);
      setCoupons([]);
      setLoading(false);
      return;
    }

    setCoupons((data || []) as Coupon[]);
    setLoading(false);
  }

  function openAddForm() {
    setEditingCoupon(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEditForm(coupon: Coupon) {
    setEditingCoupon(coupon);

    setForm({
      code: coupon.code || "",
      discount_type: coupon.discount_type,
      discount_value: String(
        coupon.discount_value ?? ""
      ),
      minimum_order_amount: String(
        coupon.minimum_order_amount ?? ""
      ),
      maximum_discount:
        coupon.maximum_discount === null
          ? ""
          : String(coupon.maximum_discount),
      starts_at: coupon.starts_at
        ? new Date(coupon.starts_at)
            .toISOString()
            .slice(0, 16)
        : "",
      expires_at: coupon.expires_at
        ? new Date(coupon.expires_at)
            .toISOString()
            .slice(0, 16)
        : "",
      is_active: coupon.is_active,
    });

    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingCoupon(null);
    setForm(emptyForm);
  }

  async function saveCoupon() {
    const code = form.code.trim().toUpperCase();

    if (!code) {
      alert("Please enter coupon code.");
      return;
    }

    if (!form.discount_value.trim()) {
      alert("Please enter discount value.");
      return;
    }

    const discountValue =
      Number(form.discount_value);

    if (
      Number.isNaN(discountValue) ||
      discountValue <= 0
    ) {
      alert("Please enter a valid discount value.");
      return;
    }

    if (
      form.discount_type === "percentage" &&
      discountValue > 100
    ) {
      alert(
        "Percentage discount cannot be more than 100%."
      );
      return;
    }

    const minimumOrderAmount =
      form.minimum_order_amount.trim()
        ? Number(form.minimum_order_amount)
        : 0;

    if (
      Number.isNaN(minimumOrderAmount) ||
      minimumOrderAmount < 0
    ) {
      alert(
        "Please enter a valid minimum order amount."
      );
      return;
    }

    let maximumDiscount: number | null = null;

    if (form.maximum_discount.trim()) {
      maximumDiscount =
        Number(form.maximum_discount);

      if (
        Number.isNaN(maximumDiscount) ||
        maximumDiscount < 0
      ) {
        alert(
          "Please enter a valid maximum discount."
        );
        return;
      }
    }

    if (
      form.starts_at &&
      form.expires_at &&
      new Date(form.expires_at) <
        new Date(form.starts_at)
    ) {
      alert(
        "Expiry date cannot be before start date."
      );
      return;
    }

    setSaving(true);

    const couponData = {
  code,
  discount_type: form.discount_type,
  discount_value: discountValue,
  minimum_order_amount: minimumOrderAmount,
  maximum_discount_amount: maximumDiscount,
  start_date: form.starts_at
    ? new Date(form.starts_at).toISOString()
    : new Date().toISOString(),
  end_date: form.expires_at
    ? new Date(form.expires_at).toISOString()
    : null,
  is_active: form.is_active,
};

    if (editingCoupon) {
      const { error } = await supabase
        .from("coupons")
        .update(couponData)
        .eq("id", editingCoupon.id);

      if (error) {
        console.error(
          "COUPON UPDATE ERROR:",
          error
        );

        alert(
          "Unable to update coupon. Check console."
        );

        setSaving(false);
        return;
      }

      alert("Coupon updated successfully!");
    } else {
      const { error } = await supabase
        .from("coupons")
        .insert(couponData);

      if (error) {
  console.error(
    "COUPON INSERT ERROR:",
    JSON.stringify(error, null, 2)
  );

  alert(
    `Unable to add coupon.\n\n${
      error.message ||
      error.details ||
      error.hint ||
      "Unknown Supabase error"
    }`
  );

  setSaving(false);
  return;
}
      alert("Coupon added successfully!");
    }

    setSaving(false);
    closeForm();
    await loadCoupons();
  }

  async function deleteCoupon(coupon: Coupon) {
    const confirmed = window.confirm(
      `Delete coupon "${coupon.code}"?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("coupons")
      .delete()
      .eq("id", coupon.id);

    if (error) {
      console.error(
        "COUPON DELETE ERROR:",
        error
      );

      alert(
        "Unable to delete coupon. Check console."
      );

      return;
    }

    alert("Coupon deleted successfully!");

    await loadCoupons();
  }

  async function toggleCoupon(coupon: Coupon) {
    const { error } = await supabase
      .from("coupons")
      .update({
        is_active: !coupon.is_active,
      })
      .eq("id", coupon.id);

    if (error) {
      console.error(
        "COUPON STATUS UPDATE ERROR:",
        error
      );

      alert(
        "Unable to update coupon status."
      );

      return;
    }

    setCoupons((current) =>
      current.map((item) =>
        item.id === coupon.id
          ? {
              ...item,
              is_active: !item.is_active,
            }
          : item
      )
    );
  }

  function formatDiscount(coupon: Coupon) {
    if (coupon.discount_type === "percentage") {
      return `${coupon.discount_value}%`;
    }

    return `₹${Number(
      coupon.discount_value
    ).toLocaleString("en-IN")}`;
  }

  function formatDate(date: string | null) {
    if (!date) return "No expiry";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  const filteredCoupons = coupons.filter(
    (coupon) => {
      const text = search
        .toLowerCase()
        .trim();

      if (!text) return true;

      return (
        coupon.code
          .toLowerCase()
          .includes(text) ||
        coupon.discount_type
          .toLowerCase()
          .includes(text) ||
        String(coupon.discount_value)
          .toLowerCase()
          .includes(text) ||
        String(
          coupon.minimum_order_amount
        )
          .toLowerCase()
          .includes(text)
      );
    }
  );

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
              Coupons
            </h1>

            <p className="text-zinc-400 mt-2">
              Manage discount coupons and offers
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="bg-yellow-400 text-black px-6 py-3 rounded-full font-bold hover:bg-yellow-300 transition"
          >
            + Add Coupon
          </button>

        </div>

        {/* ADD / EDIT FORM */}

        {showForm && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 mb-8">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-2xl font-bold">
                {editingCoupon
                  ? "Edit Coupon"
                  : "Add New Coupon"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                className="text-zinc-400 hover:text-white text-2xl"
              >
                ✕
              </button>

            </div>

            <div className="grid md:grid-cols-2 gap-5">

              {/* CODE */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Coupon Code
                </label>

                <input
                  type="text"
                  value={form.code}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      code: e.target.value
                        .toUpperCase(),
                    })
                  }
                  placeholder="WELCOME10"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* TYPE */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Discount Type
                </label>

                <select
                  value={form.discount_type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discount_type:
                        e.target.value as
                          | "percentage"
                          | "fixed",
                    })
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                >
                  <option value="percentage">
                    Percentage
                  </option>

                  <option value="fixed">
                    Fixed ₹
                  </option>
                </select>
              </div>

              {/* DISCOUNT */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Discount Value
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.discount_value}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discount_value:
                        e.target.value,
                    })
                  }
                  placeholder={
                    form.discount_type ===
                    "percentage"
                      ? "10"
                      : "500"
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* MINIMUM ORDER */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Minimum Order Amount
                </label>

                <input
                  type="number"
                  min="0"
                  value={
                    form.minimum_order_amount
                  }
                  onChange={(e) =>
                    setForm({
                      ...form,
                      minimum_order_amount:
                        e.target.value,
                    })
                  }
                  placeholder="1000"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* MAXIMUM DISCOUNT */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Maximum Discount
                  {form.discount_type ===
                    "fixed" && (
                    <span className="text-zinc-600">
                      {" "}
                      (Optional)
                    </span>
                  )}
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.maximum_discount}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      maximum_discount:
                        e.target.value,
                    })
                  }
                  placeholder="500"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* START DATE */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Start Date
                </label>

                <input
                  type="datetime-local"
                  value={form.starts_at}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      starts_at:
                        e.target.value,
                    })
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* EXPIRY */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Expiry Date
                </label>

                <input
                  type="datetime-local"
                  value={form.expires_at}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      expires_at:
                        e.target.value,
                    })
                  }
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />

                <p className="text-xs text-zinc-500 mt-2">
                  Leave empty for no expiry.
                </p>
              </div>

              {/* ACTIVE */}

              <div className="flex items-center gap-3 md:col-span-2">

                <input
                  id="coupon-active"
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_active:
                        e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-yellow-400"
                />

                <label
                  htmlFor="coupon-active"
                  className="text-sm font-semibold"
                >
                  Coupon is active
                </label>

              </div>

            </div>

            {/* BUTTONS */}

            <div className="flex flex-col sm:flex-row gap-4 mt-7">

              <button
                type="button"
                onClick={saveCoupon}
                disabled={saving}
                className="bg-yellow-400 text-black px-7 py-3 rounded-full font-bold hover:bg-yellow-300 transition disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingCoupon
                  ? "Update Coupon"
                  : "Add Coupon"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="border border-zinc-700 px-7 py-3 rounded-full font-semibold hover:bg-zinc-800 transition"
              >
                Cancel
              </button>

            </div>

          </div>
        )}

        {/* COUPONS */}

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">

          {/* HEADER */}

          <div className="p-6 border-b border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div>
              <h2 className="text-2xl font-bold text-yellow-400">
                All Coupons
              </h2>

              <p className="text-zinc-500 text-sm mt-1">
                {filteredCoupons.length} coupon
                {filteredCoupons.length !== 1
                  ? "s"
                  : ""}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search coupons..."
                className="w-full md:w-64 bg-zinc-800 border border-zinc-700 rounded-full px-5 py-3 text-white outline-none focus:border-yellow-400"
              />

              <button
                type="button"
                onClick={loadCoupons}
                className="border border-zinc-700 px-4 py-2 rounded-full text-sm hover:bg-zinc-800 transition"
              >
                Refresh
              </button>

            </div>

          </div>

          {/* LIST */}

          {loading ? (
            <div className="p-10 text-center text-zinc-400">
              Loading coupons...
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="p-10 text-center text-zinc-400">
              {search
                ? "No coupons found for your search."
                : "No coupons found."}
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">

              {filteredCoupons.map(
                (coupon) => (

                  <div
                    key={coupon.id}
                    className="p-5 md:p-6"
                  >

                    <div className="flex flex-col lg:flex-row lg:items-center gap-5">

                      {/* CODE */}

                      <div className="flex-1">

                        <div className="flex flex-wrap items-center gap-3">

                          <h3 className="text-xl font-bold text-white">
                            {coupon.code}
                          </h3>

                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              coupon.is_active
                                ? "bg-green-950 text-green-400"
                                : "bg-zinc-800 text-zinc-500"
                            }`}
                          >
                            {coupon.is_active
                              ? "Active"
                              : "Inactive"}
                          </span>

                        </div>

                        <p className="text-zinc-500 text-sm mt-2">
                          Minimum order: ₹
                          {Number(
                            coupon.minimum_order_amount
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>

                      </div>

                      {/* DISCOUNT */}

                      <div className="min-w-[150px]">

                        <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
                          Discount
                        </p>

                        <p className="text-xl font-bold text-yellow-400">
                          {formatDiscount(coupon)}
                        </p>

                      </div>

                      {/* MAX */}

                      <div className="min-w-[150px]">

                        <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
                          Max Discount
                        </p>

                        <p className="font-semibold">
                          {coupon.maximum_discount ===
                          null
                            ? "No limit"
                            : `₹${Number(
                                coupon.maximum_discount
                              ).toLocaleString(
                                "en-IN"
                              )}`}
                        </p>

                      </div>

                      {/* EXPIRY */}

                      <div className="min-w-[140px]">

                        <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">
                          Expires
                        </p>

                        <p className="font-semibold">
                          {formatDate(
                            coupon.expires_at
                          )}
                        </p>

                      </div>

                      {/* ACTIONS */}

                      <div className="flex flex-wrap gap-3">

                        <button
                          type="button"
                          onClick={() =>
                            toggleCoupon(coupon)
                          }
                          className="border border-zinc-700 px-4 py-2.5 rounded-full text-sm font-semibold hover:bg-zinc-800 transition"
                        >
                          {coupon.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openEditForm(coupon)
                          }
                          className="border border-zinc-700 px-5 py-2.5 rounded-full font-semibold hover:bg-zinc-800 transition"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteCoupon(coupon)
                          }
                          className="border border-red-900 text-red-400 px-5 py-2.5 rounded-full font-semibold hover:bg-red-950 transition"
                        >
                          Delete
                        </button>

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