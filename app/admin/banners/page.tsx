"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Banner = {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

const emptyForm = {
  title: "",
  subtitle: "",
  image_url: "",
  link_url: "",
  is_active: true,
  sort_order: 0,
};

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const loadBanners = async () => {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Banners error:", error);
      setMessage("Unable to load banners.");
      setLoading(false);
      return;
    }

    setBanners((data as Banner[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (banner: Banner) => {
    setEditingId(banner.id);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || "",
      image_url: banner.image_url,
      link_url: banner.link_url || "",
      is_active: banner.is_active,
      sort_order: banner.sort_order,
    });
    setMessage("");
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setMessage("Please enter a banner title.");
      return;
    }

    if (!form.image_url.trim()) {
      setMessage("Please enter an image URL.");
      return;
    }

    setSaving(true);
    setMessage("");

    const bannerData = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || null,
      image_url: form.image_url.trim(),
      link_url: form.link_url.trim() || null,
      is_active: form.is_active,
      sort_order: Number(form.sort_order) || 0,
    };

    if (editingId) {
      const { error } = await supabase
        .from("banners")
        .update(bannerData)
        .eq("id", editingId);

      if (error) {
        console.error("Update banner error:", error);
        setMessage("Unable to update banner.");
        setSaving(false);
        return;
      }

      setMessage("Banner updated successfully.");
    } else {
      const { error } = await supabase
        .from("banners")
        .insert(bannerData);

      if (error) {
        console.error("Create banner error:", error);
        setMessage("Unable to create banner.");
        setSaving(false);
        return;
      }

      setMessage("Banner created successfully.");
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setSaving(false);

    await loadBanners();
  };

  const toggleActive = async (banner: Banner) => {
    setMessage("");

    const { error } = await supabase
      .from("banners")
      .update({ is_active: !banner.is_active })
      .eq("id", banner.id);

    if (error) {
      console.error("Toggle banner error:", error);
      setMessage("Unable to update banner status.");
      return;
    }

    setBanners((currentBanners) =>
      currentBanners.map((item) =>
        item.id === banner.id
          ? { ...item, is_active: !item.is_active }
          : item
      )
    );
  };

  const deleteBanner = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this banner?"
    );

    if (!confirmed) return;

    setMessage("");

    const { error } = await supabase
      .from("banners")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Delete banner error:", error);
      setMessage("Unable to delete banner.");
      return;
    }

    setBanners((currentBanners) =>
      currentBanners.filter((banner) => banner.id !== id)
    );

    setMessage("Banner deleted successfully.");
  };

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Banners</h1>
        <p className="mt-4 text-gray-500">Loading banners...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Banners</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage homepage banners and promotions.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Add Banner
        </button>
      </div>

      {message && (
        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
          {message}
        </div>
      )}

      {showForm && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold">
            {editingId ? "Edit Banner" : "Add Banner"}
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="Summer Sale"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Subtitle
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) =>
                  setForm({ ...form, subtitle: e.target.value })
                }
                placeholder="Up to 30% off"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Image URL
              </label>
              <input
                type="text"
                value={form.image_url}
                onChange={(e) =>
                  setForm({ ...form, image_url: e.target.value })
                }
                placeholder="https://example.com/banner.jpg"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Link URL
              </label>
              <input
                type="text"
                value={form.link_url}
                onChange={(e) =>
                  setForm({ ...form, link_url: e.target.value })
                }
                placeholder="/products"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      sort_order: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
                />
              </div>

              <div className="flex items-center gap-3 pt-7">
                <input
                  id="banner-active"
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_active: e.target.checked,
                    })
                  }
                  className="h-4 w-4"
                />

                <label
                  htmlFor="banner-active"
                  className="text-sm font-medium"
                >
                  Active
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Banner"
                  : "Create Banner"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {banners.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-gray-500">No banners found.</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <div className="grid md:grid-cols-[260px_1fr]">
                <div className="h-48 bg-gray-100 md:h-full">
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold">
                        {banner.title}
                      </h2>

                      {banner.subtitle && (
                        <p className="mt-1 text-sm text-gray-500">
                          {banner.subtitle}
                        </p>
                      )}
                    </div>

                    {banner.is_active ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        Active
                      </span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                        Inactive
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-1 text-xs text-gray-500">
                    <p>
                      <span className="font-medium">Sort order:</span>{" "}
                      {banner.sort_order}
                    </p>

                    {banner.link_url && (
                      <p className="break-all">
                        <span className="font-medium">Link:</span>{" "}
                        {banner.link_url}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditForm(banner)}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => toggleActive(banner)}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50"
                    >
                      {banner.is_active ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      onClick={() => deleteBanner(banner.id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}