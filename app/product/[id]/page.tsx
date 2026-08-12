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
  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariant | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        const loadedVariants =
          (variantData || []) as ProductVariant[];

        setVariants(loadedVariants);

        if (loadedVariants.length > 0) {
          setSelectedVariant(loadedVariants[0]);
        }
      }

      setLoading(false);
    }

    loadProduct();
  }, [productId]);

  const handleAddToCart = async () => {
    if (!product) return;

    if (!selectedVariant) {
      alert("Please select a size first.");
      return;
    }

    await addToCart(product.id, selectedVariant.id);

    alert(
      `${selectedVariant.size} added to cart successfully!`
    );
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">
          Loading product...
        </p>
      </main>
    );
  }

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

  return (
    <main className="min-h-screen bg-black text-white py-16 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">

        {/* PRODUCT IMAGE */}

        <div className="bg-zinc-900 rounded-3xl overflow-hidden">
          <img
            src={product.image || "/placeholder.png"}
            alt={product.name}
            className="w-full h-[550px] object-cover"
          />
        </div>

        {/* PRODUCT DETAILS */}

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
            {Number(
              selectedVariant?.price ?? product.price
            ).toLocaleString("en-IN")}
          </h2>

          {/* DESCRIPTION */}

          <p className="text-zinc-400 mt-8 leading-8">
            {product.description}
          </p>

          {/* SIZES */}

          {variants.length > 0 && (
            <div className="mt-8">

              <h3 className="text-lg font-semibold mb-4">
                Select Size
              </h3>

              <div className="flex flex-wrap gap-3">

                {variants.map((variant) => {
                  const selected =
                    selectedVariant?.id === variant.id;

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() =>
                        setSelectedVariant(variant)
                      }
                      disabled={variant.stock <= 0}
                      className={`px-6 py-3 rounded-full border transition ${
                        selected
                          ? "bg-yellow-400 text-black border-yellow-400"
                          : "border-zinc-700 text-white hover:border-yellow-400"
                      } ${
                        variant.stock <= 0
                          ? "opacity-40 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      {variant.size}
                    </button>
                  );
                })}

              </div>

              {selectedVariant && (
                <p className="text-zinc-400 text-sm mt-4">
                  {selectedVariant.stock > 0
                    ? `${selectedVariant.stock} available`
                    : "Out of stock"}
                </p>
              )}

            </div>
          )}

          {/* ADD TO CART */}

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={
              !selectedVariant ||
              selectedVariant.stock <= 0
            }
            className="mt-10 bg-yellow-400 text-black px-10 py-4 rounded-full font-semibold hover:bg-yellow-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add To Cart
          </button>

        </div>
      </div>
    </main>
  );
}