"use client";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

export default function CartPage() {
  const {
    cart,
    loading,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
  } = useCart();

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">Loading cart...</p>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-black text-white">
        <div className="max-w-5xl mx-auto px-6 py-20 text-center">
          <div className="text-7xl mb-6">🛒</div>

          <h1 className="text-4xl font-bold mb-4">
            Your Cart is Empty
          </h1>

          <p className="text-zinc-400 mb-8">
            Looks like you haven't added any perfumes yet.
          </p>

          <Link
            href="/"
            className="inline-block bg-white text-black px-8 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  const total = getCartTotal();

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-6xl mx-auto px-6 py-12">

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-2">
              Shopping Bag
            </p>

            <h1 className="text-4xl md:text-5xl font-bold">
              Your Cart
            </h1>
          </div>

          <button
            type="button"
            onClick={clearCart}
            className="text-red-400 hover:text-red-300 transition"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 space-y-5">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5"
              >
                <div className="flex gap-5">

                  <div className="w-28 h-32 md:w-36 md:h-40 rounded-2xl overflow-hidden bg-zinc-800 flex-shrink-0">
                    <img
                      src={item.products.image || "/placeholder.png"}
                      alt={item.products.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="flex justify-between gap-4">
                      <div>
                        <h2 className="text-xl md:text-2xl font-bold">
                          {item.products.name}
                        </h2>

                        <p className="text-zinc-400 mt-1">
                            ₹
                            {Number(
                              item.product_variants?.price ??
                                item.products.price
                            ).toLocaleString("en-IN")}
                          </p>

                          {item.product_variants?.size && (
                            <p className="text-sm text-yellow-400 mt-2">
                              Size: {item.product_variants.size}
                            </p>
                          )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-zinc-500 hover:text-red-400 transition"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-8">

                      <div className="flex items-center border border-zinc-700 rounded-full overflow-hidden">

                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id)}
                          className="w-10 h-10 hover:bg-zinc-800 transition"
                        >
                          −
                        </button>

                        <span className="w-12 text-center font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.id)}
                          className="w-10 h-10 hover:bg-zinc-800 transition"
                        >
                          +
                        </button>

                      </div>

                      <p className="font-bold text-lg">
                        ₹
                        {(
                          Number(
                            item.product_variants?.price ??
                              item.products.price
                          ) * item.quantity
                        ).toLocaleString("en-IN")}
                      </p>

                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sticky top-24">

              <h2 className="text-2xl font-bold mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 text-zinc-300">

                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span className="text-green-400">
                    FREE
                  </span>
                </div>

                <div className="border-t border-zinc-700 pt-4 flex justify-between text-white text-xl font-bold">
                  <span>Total</span>
                  <span>
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

              </div>

              <Link
                href="/checkout"
                className="block text-center w-full mt-8 bg-white text-black py-4 rounded-full font-bold hover:bg-gray-200 transition"
              >
                Proceed to Checkout
              </Link>

              <Link
                href="/"
                className="block text-center mt-4 text-zinc-400 hover:text-white transition"
              >
                Continue Shopping
              </Link>

            </div>
          </div>

        </div>
      </div>
    </main>
  );
}