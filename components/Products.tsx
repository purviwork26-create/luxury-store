"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useSearch } from "../context/SearchContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  stock: number;
};

export default function Products() {
  const { user } = useAuth();
  const router = useRouter();

  const { addToCart } = useCart();
  const { search } = useSearch();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // LOAD PRODUCTS
  // =========================

  useEffect(() => {
    async function loadProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        console.error("Products error:", error);
        setLoading(false);
        return;
      }

      setProducts(data || []);
      setLoading(false);
    }

    loadProducts();
  }, []);

  // =========================
  // SEARCH
  // =========================

  const filteredProducts = products.filter((product) =>
    product.name
      .toLowerCase()
      .includes((search || "").toLowerCase())
  );

  return (
    <section className="py-20 bg-black">
      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white">
            Best Sellers
          </h2>

          <p className="text-zinc-400 mt-3">
            Discover our most loved fragrances
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center text-zinc-400 py-10">
            Loading perfumes...
          </div>
        )}

        {/* No Products */}
        {!loading && filteredProducts.length === 0 && (
          <div className="text-center text-zinc-400 py-10">
            No perfumes found.
          </div>
        )}

        {/* Products */}
        {!loading && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 hover:border-yellow-400/50 transition"
              >

                {/* Image */}
                <div className="relative h-80 overflow-hidden">

                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />

                  {/* Best Seller Badge */}
                  <span className="absolute top-4 left-4 bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full">
                    BEST SELLER
                  </span>

                  {/* Wishlist */}
                  <button
                    type="button"
                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 hover:bg-red-500 hover:text-white transition"
                  >
                    ❤️
                  </button>
                </div>

                {/* Product Info */}
                <div className="p-6">

                  <h3 className="text-2xl font-bold mt-2 text-white">
                    {product.name}
                  </h3>

                  <p className="text-zinc-400 text-sm mt-2">
                    {product.description}
                  </p>

                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-yellow-400 text-lg">
                      ★★★★★
                    </span>

                    <span className="text-zinc-400 text-sm">
                      (4.9 • 248 Reviews)
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mt-4">
                    <span className="text-2xl font-bold text-white">
                      ₹{product.price}
                    </span>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 mt-5">

                    {/* View Details */}
                    <Link
                      href={`/products/${product.id}`}
                      className="flex-1 border border-zinc-700 text-white py-3 rounded-full font-semibold text-center hover:bg-zinc-800 transition"
                    >
                      View Details
                    </Link>

                    {/* Add To Cart */}
                    <button
                      type="button"
                      onClick={async () => {
                        if (!user) {
                          router.push("/login");
                          return;
                        }

                        await addToCart(product.id);

                        alert("Added to cart successfully!");
                      }}
                      className="flex-1 bg-white text-black py-3 rounded-full font-semibold hover:bg-gray-200 transition"
                    >
                      Add to Cart
                    </button>

                  </div>
                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </section>
  );
}