"use client";

import Products from "../../components/Products";

export default function ProductsPage() {
  return (
    <main className="min-h-screen bg-black text-white py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-3">
            Our Collection
          </p>

          <h1 className="text-4xl md:text-5xl font-bold">
            All Products
          </h1>

          <p className="text-zinc-400 mt-4">
            Explore our complete fragrance collection.
          </p>
        </div>

        <Products />
      </div>
    </main>
  );
}