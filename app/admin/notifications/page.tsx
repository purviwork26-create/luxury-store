"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
};

const emptyForm = {
  title: "",
  message: "",
  type: "general",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const loadNotifications = async () => {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Notifications error:", error);
      setMessage("Unable to load notifications.");
      setLoading(false);
      return;
    }

    setNotifications((data as Notification[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (notification: Notification) => {
    setEditingId(notification.id);
    setForm({
      title: notification.title,
      message: notification.message,
      type: notification.type,
    });
    setMessage("");
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setMessage("Please enter a notification title.");
      return;
    }

    if (!form.message.trim()) {
      setMessage("Please enter a notification message.");
      return;
    }

    setSaving(true);
    setMessage("");

    const notificationData = {
      title: form.title.trim(),
      message: form.message.trim(),
      type: form.type.trim() || "general",
    };

    if (editingId) {
      const { error } = await supabase
        .from("notifications")
        .update(notificationData)
        .eq("id", editingId);

      if (error) {
        console.error("Update notification error:", error);
        setMessage("Unable to update notification.");
        setSaving(false);
        return;
      }

      setMessage("Notification updated successfully.");
    } else {
      const { error } = await supabase
        .from("notifications")
        .insert(notificationData);

      if (error) {
        console.error("Create notification error:", error);
        setMessage("Unable to create notification.");
        setSaving(false);
        return;
      }

      setMessage("Notification created successfully.");
    }

    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setSaving(false);

    await loadNotifications();
  };

  const toggleRead = async (notification: Notification) => {
    setMessage("");

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: !notification.is_read })
      .eq("id", notification.id);

    if (error) {
      console.error("Toggle notification error:", error);
      setMessage("Unable to update notification.");
      return;
    }

    setNotifications((currentNotifications) =>
      currentNotifications.map((item) =>
        item.id === notification.id
          ? { ...item, is_read: !item.is_read }
          : item
      )
    );
  };

  const deleteNotification = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    setMessage("");

    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Delete notification error:", error);
      setMessage("Unable to delete notification.");
      return;
    }

    setNotifications((currentNotifications) =>
      currentNotifications.filter(
        (notification) => notification.id !== id
      )
    );

    setMessage("Notification deleted successfully.");
  };

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="mt-4 text-gray-500">
          Loading notifications...
        </p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage store notifications.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          + Add Notification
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
            {editingId
              ? "Edit Notification"
              : "Add Notification"}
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
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
                placeholder="New Offer"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Message
              </label>

              <textarea
                value={form.message}
                onChange={(e) =>
                  setForm({
                    ...form,
                    message: e.target.value,
                  })
                }
                placeholder="Get 20% off on selected perfumes."
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Type
              </label>

              <select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-black"
              >
                <option value="general">General</option>
                <option value="order">Order</option>
                <option value="promotion">Promotion</option>
                <option value="system">System</option>
              </select>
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
                  ? "Update Notification"
                  : "Create Notification"}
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

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-gray-500">
            No notifications found.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">
                  Title
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Message
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Type
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Status
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Date
                </th>

                <th className="px-4 py-3 text-left font-medium">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {notifications.map((notification) => (
                <tr
                  key={notification.id}
                  className="border-b border-gray-100 last:border-b-0"
                >
                  <td className="px-4 py-4 font-medium">
                    {notification.title}
                  </td>

                  <td className="max-w-sm px-4 py-4">
                    <p className="break-words text-gray-600">
                      {notification.message}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize">
                      {notification.type}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    {notification.is_read ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        Read
                      </span>
                    ) : (
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
                        Unread
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                    {new Date(
                      notification.created_at
                    ).toLocaleDateString()}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          openEditForm(notification)
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          toggleRead(notification)
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50"
                      >
                        {notification.is_read
                          ? "Mark Unread"
                          : "Mark Read"}
                      </button>

                      <button
                        onClick={() =>
                          deleteNotification(notification.id)
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}