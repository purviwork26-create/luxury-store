"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { useSearch } from "../context/SearchContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  stock: number;
};

type ProductVariant = {
  id: string;
  product_id: string;
  size: string;
  price: number;
  stock: number;
};

export default function Products() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { search } = useSearch();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [variants, setVariants] = useState<ProductVariant[]>([]);

  // ==========================================
  // MULTI SELECT
  // product.id -> array of selected variant ids
  // ==========================================

  const [selectedVariants, setSelectedVariants] =
    useState<Record<string, string[]>>({});

  const [popupMessage, setPopupMessage] = useState("");
  const popupButtonRef = useRef<HTMLButtonElement>(null);

  // ==========================================
  // POPUP
  // ==========================================

  const showPopup = (message: string) => {
    setPopupMessage(message);
  };

  // ==========================================
  // LOAD PRODUCTS + VARIANTS
  // ==========================================

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);

        // PRODUCTS
        const {
          data: productData,
          error: productError,
        } = await supabase
          .from("products")
          .select("*")
          .order("created_at", {
            ascending: false,
          });

        if (productError) {
          console.error(
            "Products error:",
            productError
          );

          setProducts([]);
          setLoading(false);
          return;
        }

        setProducts(
          (productData || []) as Product[]
        );

        // VARIANTS
        const {
          data: variantData,
          error: variantError,
        } = await supabase
          .from("product_variants")
          .select(
            "id, product_id, size, price, stock"
          )
          .order("created_at", {
            ascending: true,
          });

        if (variantError) {
          console.error(
            "Product variants error:",
            variantError
          );

          setVariants([]);
        } else {
          setVariants(
            (variantData || []) as ProductVariant[]
          );
        }
      } catch (error) {
        console.error(
          "Load products error:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredProducts = products.filter(
    (product) =>
      product.name
        .toLowerCase()
        .includes(
          (search || "").toLowerCase()
        )
  );

  // ==========================================
  // SELECT / UNSELECT SIZE
  // ==========================================

  const handleSelectVariant = (
    productId: string,
    variantId: string
  ) => {
    setSelectedVariants((previous) => {
      const current =
        previous[productId] || [];

      const alreadySelected =
        current.includes(variantId);

      if (alreadySelected) {
        // REMOVE SIZE
        return {
          ...previous,
          [productId]: current.filter(
            (id) => id !== variantId
          ),
        };
      }

      // ADD SIZE
      return {
        ...previous,
        [productId]: [
          ...current,
          variantId,
        ],
      };
    });
  };

  // ==========================================
  // ADD ALL SELECTED SIZES TO CART
  // ==========================================

  const handleAddToCart = async (
    product: Product
  ) => {
    if (!user) {
      showPopup("Please login first.");
      return;
    }

    const selectedIds =
      selectedVariants[product.id] || [];

    if (selectedIds.length === 0) {
      showPopup(
        "Please select at least one size."
      );
      return;
    }

    const productVariants =
      variants.filter(
        (variant) =>
          String(variant.product_id).trim() ===
          String(product.id).trim()
      );

    const selectedProductVariants =
      productVariants.filter((variant) =>
        selectedIds.includes(variant.id)
      );

    if (
      selectedProductVariants.length === 0
    ) {
      showPopup(
        "Please select a valid size."
      );
      return;
    }

    try {
      // ADD EVERY SELECTED SIZE
      for (const variant of selectedProductVariants) {
        if (variant.stock > 0) {
          await addToCart(
            product.id,
            variant.id
          );
        }
      }

      const selectedSizes =
        selectedProductVariants
          .map(
            (variant) =>
              `${variant.size}`
          )
          .join(", ");

      // CLEAR SELECTION AFTER ADD TO CART
      setSelectedVariants((previous) => ({
        ...previous,
        [product.id]: [],
      }));

      showPopup(
        `${selectedSizes} added to cart successfully!`
      );
    } catch (error) {
      console.error(
        "Add to cart error:",
        error
      );

      showPopup(
        "Unable to add product to cart."
      );
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <>
      {/* ================================= */}
      {/* POPUP */}
      {/* ================================= */}

      {popupMessage && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm px-6">

          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl border border-yellow-400/30 bg-zinc-900 p-8 text-center shadow-2xl"
          >

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-400/10 border border-yellow-400/30">
              <span className="text-3xl">
                ✓
              </span>
            </div>

            <h3 className="text-2xl font-bold text-white">
              Kalingo Aroma
            </h3>

            <p className="mt-4 text-zinc-300 leading-7">
              {popupMessage}
            </p>

            <button
              ref={popupButtonRef}
              type="button"
              autoFocus
              onClick={() =>
                setPopupMessage("")
              }
              className="mt-7 w-full rounded-full bg-yellow-400 py-3.5 font-bold text-black transition hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 focus:ring-offset-zinc-900"
            >
              OK
            </button>

          </div>
        </div>
      )}

      {/* ================================= */}
      {/* PRODUCTS */}
      {/* ================================= */}

      <section className="py-20 bg-black">

        <div className="max-w-7xl mx-auto px-6">

          {/* HEADING */}

          <div className="text-center mb-12">

            <h2 className="text-4xl md:text-5xl font-bold text-white">
              Best Sellers
            </h2>

            <p className="text-zinc-400 mt-3">
              Discover our most loved fragrances
            </p>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="text-center text-zinc-400 py-10">
              Loading perfumes...
            </div>
          )}

          {/* NO PRODUCTS */}

          {!loading &&
            filteredProducts.length === 0 && (
              <div className="text-center text-zinc-400 py-10">
                No perfumes found.
              </div>
            )}

          {/* PRODUCT GRID */}

          {!loading &&
            filteredProducts.length > 0 && (

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                {filteredProducts.map(
                  (product) => {

                    const productVariants =
                      variants.filter(
                        (variant) =>
                          String(
                            variant.product_id
                          ).trim() ===
                          String(
                            product.id
                          ).trim()
                      );

                    const selectedIds =
                      selectedVariants[
                        product.id
                      ] || [];

                    const selectedProductVariants =
                      productVariants.filter(
                        (variant) =>
                          selectedIds.includes(
                            variant.id
                          )
                      );

                    const selectedTotal =
                      selectedProductVariants.reduce(
                        (
                          total,
                          variant
                        ) =>
                          total +
                          Number(
                            variant.price
                          ),
                        0
                      );

                    return (

                      <div
                        key={product.id}
                        className="group bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 hover:border-yellow-400/50 transition"
                      >

                        {/* ================================= */}
                        {/* IMAGE */}
                        {/* ================================= */}

                        <div className="relative h-80 overflow-hidden">

                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />

                          {/* BADGE */}

                          <span className="absolute top-4 left-4 bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full">
                            BEST SELLER
                          </span>

                          {/* WISHLIST */}

                          <button
                            type="button"
                            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 hover:bg-red-500 hover:text-white transition"
                          >
                            ❤️
                          </button>

                        </div>

                        {/* ================================= */}
                        {/* PRODUCT INFO */}
                        {/* ================================= */}

                        <div className="p-6">

                          <h3 className="text-2xl font-bold mt-2 text-white">
                            {product.name}
                          </h3>

                          <p className="text-zinc-400 text-sm mt-2">
                            {product.description}
                          </p>

                          {/* RATING */}

                          <div className="flex items-center gap-2 mt-3">

                            <span className="text-yellow-400 text-lg">
                              ★★★★★
                            </span>

                            <span className="text-zinc-400 text-sm">
                              (4.9 • 248 Reviews)
                            </span>

                          </div>

                          {/* ================================= */}
                          {/* SIZE SELECTION */}
                          {/* ================================= */}

                          <div className="mt-4">

                            <div className="flex items-center justify-between mb-2">

                              <p className="text-sm text-zinc-400">
                                Select Size
                              </p>

                              {selectedIds.length >
                                0 && (
                                <span className="text-xs text-yellow-400">
                                  {
                                    selectedIds.length
                                  }{" "}
                                  selected
                                </span>
                              )}

                            </div>

                            <div className="flex flex-wrap gap-2">

                              {productVariants.length >
                              0 ? (

                                productVariants.map(
                                  (
                                    variant
                                  ) => {

                                    const isSelected =
                                      selectedIds.includes(
                                        variant.id
                                      );

                                    const outOfStock =
                                      variant.stock <=
                                      0;

                                    return (

                                      <button
                                        key={
                                          variant.id
                                        }
                                        type="button"
                                        disabled={
                                          outOfStock
                                        }
                                        onClick={() =>
                                          handleSelectVariant(
                                            product.id,
                                            variant.id
                                          )
                                        }
                                        className={`
                                          px-4
                                          py-2
                                          rounded-full
                                          border
                                          text-sm
                                          font-semibold
                                          transition
                                          ${
                                            isSelected
                                              ? "border-yellow-400 bg-yellow-400 text-black"
                                              : "border-zinc-700 text-white hover:border-yellow-400 hover:text-yellow-400"
                                          }
                                          ${
                                            outOfStock
                                              ? "opacity-40 cursor-not-allowed"
                                              : "cursor-pointer"
                                          }
                                        `}
                                      >

                                        {variant.size}
                                        {" — ₹"}
                                        {Number(
                                          variant.price
                                        ).toLocaleString(
                                          "en-IN"
                                        )}

                                        {isSelected && (
                                          <span className="ml-2">
                                            ✓
                                          </span>
                                        )}

                                      </button>

                                    );
                                  }
                                )

                              ) : (

                                <p className="text-red-400 text-sm">
                                  No sizes available
                                </p>

                              )}

                            </div>

                            {/* ================================= */}
                            {/* SELECTED SIZES */}
                            {/* ================================= */}

                            {selectedProductVariants.length >
                              0 && (

                              <div className="mt-4 rounded-xl bg-black/40 border border-zinc-800 p-3">

                                <p className="text-xs text-zinc-500 mb-2">
                                  Selected sizes
                                </p>

                                <div className="space-y-1">

                                  {selectedProductVariants.map(
                                    (
                                      variant
                                    ) => (

                                      <div
                                        key={
                                          variant.id
                                        }
                                        className="flex justify-between text-sm"
                                      >

                                        <span className="text-zinc-300">
                                          {
                                            variant.size
                                          }
                                        </span>

                                        <span className="text-yellow-400">
                                          ₹
                                          {Number(
                                            variant.price
                                          ).toLocaleString(
                                            "en-IN"
                                          )}
                                        </span>

                                      </div>

                                    )
                                  )}

                                </div>

                                {/* TOTAL */}

                                <div className="border-t border-zinc-800 mt-2 pt-2 flex justify-between">

                                  <span className="text-white font-semibold">
                                    Total
                                  </span>

                                  <span className="text-yellow-400 font-bold">
                                    ₹
                                    {selectedTotal.toLocaleString(
                                      "en-IN"
                                    )}
                                  </span>

                                </div>

                              </div>

                            )}

                          </div>

                          {/* ================================= */}
                          {/* BUTTONS */}
                          {/* ================================= */}

                          <div className="flex gap-3 mt-5">

                            {/* VIEW DETAILS */}

                            <Link
                              href={`/product/${product.id}`}
                              className="flex-1 border border-zinc-700 text-white py-3 rounded-full font-semibold text-center hover:bg-zinc-800 transition"
                            >
                              View Details
                            </Link>

                            {/* ADD TO CART */}

                            <button
                              type="button"
                              onClick={() =>
                                handleAddToCart(
                                  product
                                )
                              }
                              disabled={
                                selectedIds.length ===
                                0
                              }
                              className="flex-1 bg-white text-black py-3 rounded-full font-semibold hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {selectedIds.length >
                              0
                                ? `Add ${
                                    selectedIds.length
                                  } Size${
                                    selectedIds.length >
                                    1
                                      ? "s"
                                      : ""
                                  }`
                                : "Select Size"}
                            </button>

                          </div>

                        </div>

                      </div>

                    );
                  }
                )}

              </div>

            )}

        </div>

      </section>
    </>
  );
}