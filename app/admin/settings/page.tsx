"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Settings = {
  id: string;
  store_name: string;
  store_email: string | null;
  store_phone: string | null;
  store_address: string | null;
  currency: string;
  shipping_charge: number;
  free_shipping_above: number | null;
  tax_percentage: number;
  store_active: boolean;
  updated_at: string;
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadSettings = async () => {
    setLoading(true);
    setMessage("");

    const {
  data: { user },
} = await supabase.auth.getUser();

console.log("SETTINGS USER:", user);

const { data: adminData, error: adminError } = await supabase
  .from("admins")
  .select("id, email")
  .eq("id", user?.id)
  .maybeSingle();

console.log("SETTINGS ADMIN:", adminData);
console.log("SETTINGS ADMIN ERROR:", adminError);
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Settings error:", error);
      setMessage("Unable to load settings.");
      setLoading(false);
      return;
    }

    setSettings(data as Settings | null);
    setLoading(false);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleChange = (
    field: keyof Settings,
    value: string | number | boolean | null
  ) => {
    setSettings((current) =>
      current ? { ...current, [field]: value } : current
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!settings) return;

    if (!settings.store_name.trim()) {
      setMessage("Please enter a store name.");
      return;
    }

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("settings")
      .update({
        store_name: settings.store_name.trim(),
        store_email: settings.store_email?.trim() || null,
        store_phone: settings.store_phone?.trim() || null,
        store_address: settings.store_address?.trim() || null,
        currency: settings.currency.trim() || "INR",
        shipping_charge: Number(settings.shipping_charge) || 0,
        free_shipping_above:
          settings.free_shipping_above === null
            ? null
            : Number(settings.free_shipping_above),
        tax_percentage: Number(settings.tax_percentage) || 0,
        store_active: settings.store_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", settings.id);

    if (error) {
      console.error("Save settings error:", error);
      setMessage("Unable to save settings.");
      setSaving(false);
      return;
    }

    setMessage("Settings saved successfully.");
    setSaving(false);

    await loadSettings();
  };

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-4 text-gray-500">Loading settings...</p>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Settings</h1>

        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-gray-500">
            No settings found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your store settings.
        </p>
      </div>

      {message && (
        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="max-w-3xl space-y-6"
      >
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold">
            Store Information
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Store Name
              </label>

              <input
                type="text"
                value={settings.store_name}
                onChange={(e) =>
                  handleChange("store_name", e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Store Email
              </label>

              <input
                type="email"
                value={settings.store_email || ""}
                onChange={(e) =>
                  handleChange("store_email", e.target.value)
                }
                placeholder="store@example.com"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Store Phone
              </label>

              <input
                type="text"
                value={settings.store_phone || ""}
                onChange={(e) =>
                  handleChange("store_phone", e.target.value)
                }
                placeholder="+91"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Store Address
              </label>

              <textarea
                value={settings.store_address || ""}
                onChange={(e) =>
                  handleChange("store_address", e.target.value)
                }
                rows={3}
                placeholder="Store address"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold">
            Pricing & Shipping
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Currency
              </label>

              <input
                type="text"
                value={settings.currency}
                onChange={(e) =>
                  handleChange("currency", e.target.value)
                }
                placeholder="INR"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Shipping Charge
              </label>

              <input
                type="number"
                min="0"
                value={settings.shipping_charge}
                onChange={(e) =>
                  handleChange(
                    "shipping_charge",
                    Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Free Shipping Above
              </label>

              <input
                type="number"
                min="0"
                value={settings.free_shipping_above ?? ""}
                onChange={(e) =>
                  handleChange(
                    "free_shipping_above",
                    e.target.value === ""
                      ? null
                      : Number(e.target.value)
                  )
                }
                placeholder="Leave empty to disable"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Tax Percentage
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={settings.tax_percentage}
                onChange={(e) =>
                  handleChange(
                    "tax_percentage",
                    Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold">
            Store Status
          </h2>

          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={settings.store_active}
              onChange={(e) =>
                handleChange(
                  "store_active",
                  e.target.checked
                )
              }
              className="h-4 w-4"
            />

            <span className="text-sm font-medium">
              Store is active
            </span>
          </label>

          <p className="mt-2 text-xs text-gray-500">
            You can use this setting later to temporarily
            disable the store.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}