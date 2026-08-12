"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../lib/supabase";

type Review = {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  review_text: string | null;
  is_approved: boolean;
  created_at: string;
};

type Product = {
  id: string;
  name: string;
};

export default function AdminReviewsPage() {
  const { user, loading: authLoading } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isAdmin =
    user?.email === "hpnrajvi789@gmail.com";

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadReviews();
    }
  }, [authLoading, isAdmin]);

  async function loadReviews() {
    setLoading(true);

    const [reviewsResult, productsResult] =
      await Promise.all([
        supabase
          .from("reviews")
          .select("*")
          .order("created_at", {
            ascending: false,
          }),

        supabase
          .from("products")
          .select("id, name"),
      ]);

    if (reviewsResult.error) {
      console.error(
        "ADMIN REVIEWS LOAD ERROR:",
        reviewsResult.error
      );
      setReviews([]);
    } else {
      setReviews(
        (reviewsResult.data || []) as Review[]
      );
    }

    if (productsResult.error) {
      console.error(
        "ADMIN PRODUCTS LOAD ERROR:",
        productsResult.error
      );
      setProducts([]);
    } else {
      setProducts(
        (productsResult.data || []) as Product[]
      );
    }

    setLoading(false);
  }

  function getProductName(productId: string) {
    return (
      products.find(
        (product) => product.id === productId
      )?.name || "Unknown Product"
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

  async function toggleApproval(review: Review) {
    setUpdatingId(review.id);

    const { error } = await supabase
      .from("reviews")
      .update({
        is_approved: !review.is_approved,
      })
      .eq("id", review.id);

    if (error) {
      console.error(
        "REVIEW APPROVAL ERROR:",
        error
      );

      alert(
        "Unable to update review. Check console."
      );

      setUpdatingId(null);
      return;
    }

    setReviews((currentReviews) =>
      currentReviews.map((item) =>
        item.id === review.id
          ? {
              ...item,
              is_approved: !item.is_approved,
            }
          : item
      )
    );

    setUpdatingId(null);
  }

  async function deleteReview(review: Review) {
    const confirmed = window.confirm(
      "Delete this review permanently?"
    );

    if (!confirmed) {
      return;
    }

    setUpdatingId(review.id);

    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", review.id);

    if (error) {
      console.error(
        "REVIEW DELETE ERROR:",
        error
      );

      alert(
        "Unable to delete review. Check console."
      );

      setUpdatingId(null);
      return;
    }

    setReviews((currentReviews) =>
      currentReviews.filter(
        (item) => item.id !== review.id
      )
    );

    setUpdatingId(null);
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

  const pendingCount = reviews.filter(
    (review) => !review.is_approved
  ).length;

  const approvedCount = reviews.filter(
    (review) => review.is_approved
  ).length;

  return (
    <main className="min-h-screen bg-black text-white">
      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
        <div>
          <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-2">
            LUXERY ADMIN
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            Reviews
          </h1>

          <p className="text-zinc-400 mt-2">
            Manage customer product reviews
          </p>
        </div>

        <button
          type="button"
          onClick={loadReviews}
          className="border border-zinc-700 px-5 py-3 rounded-full text-sm font-semibold hover:bg-zinc-800 transition"
        >
          Refresh Reviews
        </button>
      </div>

      {/* SUMMARY */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <p className="text-zinc-500 text-sm">
            Total Reviews
          </p>

          <p className="text-3xl font-bold mt-3">
            {reviews.length}
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <p className="text-zinc-500 text-sm">
            Pending Reviews
          </p>

          <p className="text-3xl font-bold text-yellow-400 mt-3">
            {pendingCount}
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <p className="text-zinc-500 text-sm">
            Approved Reviews
          </p>

          <p className="text-3xl font-bold text-green-400 mt-3">
            {approvedCount}
          </p>
        </div>
      </div>

      {/* REVIEWS */}

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-zinc-800">
          <h2 className="text-2xl font-bold">
            Customer Reviews
          </h2>

          <p className="text-zinc-500 text-sm mt-1">
            Approve or remove customer reviews
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-zinc-400">
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-10 text-center text-zinc-400">
            No reviews found.
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                  {/* REVIEW */}

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h3 className="font-bold text-lg">
                        {getProductName(
                          review.product_id
                        )}
                      </h3>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          review.is_approved
                            ? "bg-green-950 text-green-400"
                            : "bg-yellow-950 text-yellow-400"
                        }`}
                      >
                        {review.is_approved
                          ? "Approved"
                          : "Pending"}
                      </span>
                    </div>

                    <div className="text-yellow-400 text-lg mb-2">
                      {"★".repeat(
                        Math.min(
                          5,
                          Math.max(
                            0,
                            review.rating
                          )
                        )
                      )}
                      <span className="text-zinc-600">
                        {"★".repeat(
                          5 -
                            Math.min(
                              5,
                              Math.max(
                                0,
                                review.rating
                              )
                            )
                        )}
                      </span>

                      <span className="text-zinc-500 text-sm ml-2">
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="text-zinc-300 leading-relaxed">
                      {review.review_text ||
                        "No review text provided."}
                    </p>

                    <p className="text-xs text-zinc-500 mt-3">
                      {formatDate(
                        review.created_at
                      )}
                    </p>
                  </div>

                  {/* ACTIONS */}

                  <div className="flex flex-col sm:flex-row lg:flex-col gap-3 lg:w-36">
                    <button
                      type="button"
                      disabled={
                        updatingId === review.id
                      }
                      onClick={() =>
                        toggleApproval(review)
                      }
                      className={`px-5 py-2.5 rounded-full font-semibold text-sm transition disabled:opacity-50 ${
                        review.is_approved
                          ? "border border-yellow-900 text-yellow-400 hover:bg-yellow-950"
                          : "bg-yellow-400 text-black hover:bg-yellow-300"
                      }`}
                    >
                      {updatingId === review.id
                        ? "Updating..."
                        : review.is_approved
                        ? "Unapprove"
                        : "Approve"}
                    </button>

                    <button
                      type="button"
                      disabled={
                        updatingId === review.id
                      }
                      onClick={() =>
                        deleteReview(review)
                      }
                      className="px-5 py-2.5 rounded-full font-semibold text-sm border border-red-900 text-red-400 hover:bg-red-950 transition disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}