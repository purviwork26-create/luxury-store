"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useCart } from "../../../context/CartContext";
import { supabase } from "../../../lib/supabase";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  description: string | null;
  stock: number;
};

type ProductVariant = {
  id: string;
  product_id: string;
  size: string;
  price: number;
  stock: number;
};

export default function ProductPage() {
  const params = useParams();
  const { addToCart } = useCart();

  const productId = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  // MULTI SELECT
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set()
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);

  // IMAGE ZOOM
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState("50% 50%");

  useEffect(() => {
    async function loadProduct() {
      if (!productId) return;

      setLoading(true);
      setError("");

      const {
        data: productData,
        error: productError,
      } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (productError || !productData) {
        console.error("PRODUCT ERROR:", productError);
        setError("Product not found.");
        setLoading(false);
        return;
      }

      setProduct(productData as Product);

      const {
        data: variantData,
        error: variantError,
      } = await supabase
        .from("product_variants")
        .select("id, product_id, size, price, stock")
        .eq("product_id", productId)
        .order("created_at", {
          ascending: true,
        });

      if (variantError) {
        console.error("VARIANT ERROR:", variantError);
        setVariants([]);
      } else {
        setVariants((variantData || []) as ProductVariant[]);
      }

      setLoading(false);
    }

    loadProduct();
  }, [productId]);

  // -----------------------------------------
  // MULTI SELECT SIZE
  // -----------------------------------------

  const toggleSize = (variantId: string) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);

      if (next.has(variantId)) {
        next.delete(variantId);
      } else {
        next.add(variantId);
      }

      return next;
    });
  };

  // -----------------------------------------
  // GET SELECTED VARIANTS
  // -----------------------------------------

  const selectedVariants = variants.filter((variant) =>
    selectedIds.has(variant.id)
  );

  // -----------------------------------------
  // TOTAL
  // -----------------------------------------

  const selectedTotal = selectedVariants.reduce(
    (total, variant) => {
      return total + Number(variant.price);
    },
    0
  );

  // -----------------------------------------
  // ADD TO CART
  // -----------------------------------------

  const handleAddToCart = async () => {
    if (!product) return;

    if (selectedVariants.length === 0) {
      alert("Please select at least one size.");
      return;
    }

    try {
      setAddingToCart(true);

      for (const variant of selectedVariants) {
        if (variant.stock > 0) {
          await addToCart(product.id, variant.id);
        }
      }

      const sizes = selectedVariants
        .map((variant) => variant.size)
        .join(", ");

      // CLEAR SELECTION AFTER ADDING
      setSelectedIds(new Set());

      alert(`${sizes} added to cart successfully!`);
    } catch (error) {
      console.error("ADD TO CART ERROR:", error);
      alert("Unable to add product to cart.");
    } finally {
      setAddingToCart(false);
    }
  };

  // -----------------------------------------
  // IMAGE ZOOM
  // -----------------------------------------

  const handleImageMove = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();

    const x =
      ((e.clientX - rect.left) / rect.width) * 100;

    const y =
      ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition(`${x}% ${y}%`);
  };

  const handleImageEnter = () => {
    setIsZoomed(true);
  };

  const handleImageLeave = () => {
    setIsZoomed(false);
    setZoomPosition("50% 50%");
  };

  // -----------------------------------------
  // LOADING
  // -----------------------------------------

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">
          Loading product...
        </p>
      </main>
    );
  }

  // -----------------------------------------
  // PRODUCT NOT FOUND
  // -----------------------------------------

  if (!product) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">

          <h1 className="text-3xl font-bold mb-4">
            Product Not Found
          </h1>

          <p className="text-zinc-400 mb-8">
            {error || "This product could not be found."}
          </p>

          <Link
            href="/"
            className="inline-block bg-white text-black px-8 py-3 rounded-full font-semibold"
          >
            Back to Home
          </Link>

        </div>
      </main>
    );
  }

  // -----------------------------------------
  // PAGE
  // -----------------------------------------

  return (
    <main className="min-h-screen bg-black text-white py-16 px-6">

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">

        {/* ================================= */}
        {/* PRODUCT IMAGE */}
        {/* ================================= */}

        <div
          className="bg-zinc-900 rounded-3xl overflow-hidden h-[550px] cursor-zoom-in"
          onMouseMove={handleImageMove}
          onMouseEnter={handleImageEnter}
          onMouseLeave={handleImageLeave}
        >
          <img
            src={product.image || "/placeholder.png"}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-200"
            style={{
              transform: isZoomed
                ? "scale(2)"
                : "scale(1)",
              transformOrigin: zoomPosition,
            }}
          />
        </div>

        {/* ================================= */}
        {/* PRODUCT DETAILS */}
        {/* ================================= */}

        <div>

          <p className="text-yellow-400 uppercase tracking-[0.2em] text-sm">
            Premium Fragrance
          </p>

          <h1 className="text-5xl font-bold mt-4">
            {product.name}
          </h1>

          {/* PRICE */}

          <h2 className="text-3xl text-yellow-400 mt-6">

            ₹
            {(
              selectedVariants.length > 0
                ? selectedTotal
                : Number(product.price)
            ).toLocaleString("en-IN")}

          </h2>

          {/* DESCRIPTION */}

          <p className="text-zinc-400 mt-8 leading-8">
            {product.description}
          </p>

          {/* ================================= */}
          {/* SIZE SELECTION */}
          {/* ================================= */}

          {variants.length > 0 && (
            <div className="mt-8">

              <div className="flex items-center justify-between mb-4">

                <h3 className="text-lg font-semibold">
                  Select Size
                </h3>

                {selectedIds.size > 0 && (
                  <span className="text-sm text-yellow-400">
                    {selectedIds.size} selected
                  </span>
                )}

              </div>

              <div className="flex flex-wrap gap-3">

                {variants.map((variant) => {

                  const isSelected =
                    selectedIds.has(variant.id);

                  const isOutOfStock =
                    variant.stock <= 0;

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() =>
                        toggleSize(variant.id)
                      }
                      disabled={isOutOfStock}
                      className={`
                        px-6
                        py-3
                        rounded-full
                        border
                        transition
                        font-medium
                        ${
                          isSelected
                            ? "bg-yellow-400 text-black border-yellow-400"
                            : "bg-transparent border-zinc-700 text-white hover:border-yellow-400"
                        }
                        ${
                          isOutOfStock
                            ? "opacity-40 cursor-not-allowed"
                            : "cursor-pointer"
                        }
                      `}
                    >

                      {variant.size}

                      {isSelected && (
                        <span className="ml-2 font-bold">
                          ✓
                        </span>
                      )}

                    </button>
                  );
                })}

              </div>

              {/* SELECTED SIZE DETAILS */}

              {selectedVariants.length > 0 && (
                <div className="mt-5 p-4 rounded-xl bg-zinc-900 border border-zinc-800">

                  <p className="text-sm text-zinc-400 mb-3">
                    Selected sizes
                  </p>

                  <div className="space-y-2">

                    {selectedVariants.map(
                      (variant) => (
                        <div
                          key={variant.id}
                          className="flex items-center justify-between"
                        >

                          <span className="text-white">
                            {variant.size}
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

                  <div className="border-t border-zinc-800 mt-3 pt-3 flex items-center justify-between">

                    <span className="font-semibold">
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
          )}

          {/* ================================= */}
          {/* ADD TO CART */}
          {/* ================================= */}

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={
              selectedIds.size === 0 ||
              addingToCart
            }
            className="mt-10 w-full md:w-auto bg-yellow-400 text-black px-10 py-4 rounded-full font-semibold hover:bg-yellow-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >

            {addingToCart
              ? "Adding To Cart..."
              : selectedIds.size > 0
              ? `Add ${selectedIds.size} Size${
                  selectedIds.size > 1
                    ? "s"
                    : ""
                } To Cart`
              : "Select Size"}

          </button>

        </div>

      </div>

    </main>
  );
}