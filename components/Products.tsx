"use client";

import Link from "next/link";
import { useEffect,useRef, useState } from "react";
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

  const [variants, setVariants] =
    useState<ProductVariant[]>([]);

  const [selectedVariants, setSelectedVariants] =
    useState<Record<string, ProductVariant | null>>({});
  const [popupMessage, setPopupMessage] = useState("");
  const popupButtonRef = useRef<HTMLButtonElement>(null);

  const showPopup = (message: string) => {
    setPopupMessage(message);
  };

  // =========================
  // LOAD PRODUCTS + VARIANTS
  // =========================

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);

        // =========================
        // LOAD PRODUCTS
        // =========================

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

        // =========================
        // LOAD PRODUCT VARIANTS
        // =========================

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
          console.log(
            "PRODUCT VARIANTS:",
            variantData
          );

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

  // =========================
  // SEARCH
  // =========================

  const filteredProducts = products.filter(
    (product) =>
      product.name
        .toLowerCase()
        .includes(
          (search || "").toLowerCase()
        )
  );

  // =========================
  // SELECT VARIANT
  // =========================

  const handleSelectVariant = (
    productId: string,
    variant: ProductVariant
  ) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [productId]: variant,
    }));
  };

  // =========================
  // ADD TO CART
  // =========================

  const handleAddToCart = async (
  product: Product
) => {
  if (!user) {
    showPopup("Please login first.");
    return;
  }

  const selectedVariant =
    selectedVariants[product.id];

  if (!selectedVariant) {
    showPopup("Please select a size first.");
    return;
  }

  try {
    await addToCart(
      product.id,
      selectedVariant.id
    );

    showPopup(
      `${selectedVariant.size} added to cart successfully!`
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
  // =========================
  // UI
  // =========================

  return (
  <>
    {popupMessage && (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm px-6">
        <div
          role="dialog"
          aria-modal="true"
          className="w-full max-w-md rounded-3xl border border-yellow-400/30 bg-zinc-900 p-8 text-center shadow-2xl"
        >
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-400/10 border border-yellow-400/30">
            <span className="text-3xl">✓</span>
          </div>

          <h3 className="text-2xl font-bold text-white">
            LUXERY
          </h3>

          <p className="mt-4 text-zinc-300 leading-7">
            {popupMessage}
          </p>

          <button
            ref={popupButtonRef}
            type="button"
            autoFocus
            onClick={() => setPopupMessage("")}
            className="mt-7 w-full rounded-full bg-yellow-400 py-3.5 font-bold text-black transition hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 focus:ring-offset-zinc-900"
          >
            OK
          </button>
        </div>
      </div>
    )}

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
        {!loading &&
          filteredProducts.length === 0 && (
            <div className="text-center text-zinc-400 py-10">
              No perfumes found.
            </div>
          )}

        {/* Products */}
        {!loading &&
          filteredProducts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

              {filteredProducts.map((product) => {

                const productVariants =
                  variants.filter(
                    (variant) =>
                      String(
                        variant.product_id
                      ).trim() ===
                      String(product.id).trim()
                  );

                const selectedVariant =
                  selectedVariants[product.id];

                return (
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

                      {/* Rating */}
                      <div className="flex items-center gap-2 mt-3">
                        <span className="text-yellow-400 text-lg">
                          ★★★★★
                        </span>

                        <span className="text-zinc-400 text-sm">
                          (4.9 • 248 Reviews)
                        </span>
                      </div>

                      {/* =========================
                          SIZE / VARIANT
                      ========================= */}

                      <div className="mt-4">

                        <p className="text-sm text-zinc-400 mb-2">
                          Select Size
                        </p>

                        <div className="flex flex-wrap gap-2">

                          {productVariants.length > 0 ? (
                            productVariants.map(
                              (variant) => {

                                const isSelected =
                                  selectedVariant?.id ===
                                  variant.id;

                                return (
                                  <button
                                    key={variant.id}
                                    type="button"
                                    onClick={() =>
                                      handleSelectVariant(
                                        product.id,
                                        variant
                                      )
                                    }
                                    className={
                                      isSelected
                                        ? "px-4 py-2 rounded-full border border-yellow-400 bg-yellow-400 text-black text-sm font-semibold transition"
                                        : "px-4 py-2 rounded-full border border-zinc-700 text-white text-sm hover:border-yellow-400 hover:text-yellow-400 transition"
                                    }
                                  >
                                    {variant.size} — ₹
                                    {variant.price}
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

                        {/* Selected Size */}
                        {selectedVariant && (
                          <p className="text-yellow-400 text-sm mt-3">
                            Selected:{" "}
                            {selectedVariant.size} — ₹
                            {selectedVariant.price}
                          </p>
                        )}

                      </div>

                      {/* Buttons */}
                      <div className="flex gap-3 mt-5">

                        {/* View Details */}
                        <Link
                          href={`/product/${product.id}`}
                          className="flex-1 border border-zinc-700 text-white py-3 rounded-full font-semibold text-center hover:bg-zinc-800 transition"
                        >
                          View Details
                        </Link>

                        {/* Add To Cart */}
                        <button
                          type="button"
                          onClick={() =>
                            handleAddToCart(product)
                          }
                          className="flex-1 bg-white text-black py-3 rounded-full font-semibold hover:bg-gray-200 transition"
                        >
                          Add to Cart
                        </button>

                      </div>

                    </div>
                  </div>
                );
              })}

            </div>
          )}

      </div>
    </section>
    </>
  );
}