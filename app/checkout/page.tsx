"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../../context/CartContext";
import { supabase } from "../../lib/supabase";

export default function CheckoutPage() {
  const router = useRouter();

  const {
    cart,
    loading,
    getCartTotal,
  } = useCart();

  // Form states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && cart.length === 0) {
      router.push("/cart");
    }
  }, [cart, loading, router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-zinc-400">
          Loading checkout...
        </p>
      </main>
    );
  }

  if (cart.length === 0) {
    return null;
  }

  const total = getCartTotal();

  // TEMPORARY BUTTON TEST
  const handleContinue = () => {
    alert("BUTTON WORKING");
  };

  return (
    <main className="min-h-screen bg-black text-white py-16">
      <div className="max-w-6xl mx-auto px-6">

        <h1 className="text-5xl font-bold text-yellow-400 mb-10">
          CHECKOUT
        </h1>

        <div className="grid md:grid-cols-2 gap-10">

          {/* Shipping Address */}
          <div className="bg-zinc-900 p-8 rounded-2xl">

            <h2 className="text-2xl font-bold mb-6">
              Shipping Address
            </h2>

            <div className="space-y-4">

              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              />

              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              />

              <textarea
                placeholder="Full Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700 h-28"
              />

              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              />

              <input
                type="text"
                placeholder="Pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full p-3 rounded-lg bg-zinc-800 border border-zinc-700"
              />

            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-zinc-900 p-8 rounded-2xl">

            <h2 className="text-2xl font-bold mb-6">
              Order Summary
            </h2>

            <div className="space-y-5">

              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-4"
                >

                  <div className="flex items-center gap-4">

                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-800">
                      <img
                        src={
                          item.products.image ||
                          "/placeholder.png"
                        }
                        alt={item.products.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        {item.products.name}
                      </h3>

                      <p className="text-zinc-400 text-sm">
                        {item.product_variants?.size && (
                          <>
                            Size: {item.product_variants.size}
                            {" • "}
                          </>
                        )}

                        ₹
                        {Number(
                          item.product_variants?.price ??
                          item.products.price
                        ).toLocaleString("en-IN")}
                        {" "}×{" "}
                        {item.quantity}
                      </p>
                    </div>

                  </div>

                  <p className="font-semibold">
                    ₹
                    {(
                      Number(
                        item.product_variants?.price ??
                        item.products.price
                      ) * item.quantity
                    ).toLocaleString("en-IN")}
                  </p>

                </div>
              ))}

              <div className="flex justify-between text-zinc-300 pt-2">
                <span>Subtotal</span>

                <span>
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-zinc-300">
                <span>Delivery</span>

                <span className="text-green-400">
                  FREE
                </span>
              </div>

              <div className="border-t border-zinc-700 pt-4 flex justify-between text-xl font-bold">
                <span>Total</span>

                <span>
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

            </div>

            {/* Error Message */}
            {error && (
              <p className="mt-4 text-red-400 text-sm">
                {error}
              </p>
            )}

            {/* Continue Button */}
            <button
  type="button"
  onClick={async () => {
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!address.trim()) {
      setError("Please enter your full address.");
      return;
    }

    if (!city.trim()) {
      setError("Please enter your city.");
      return;
    }

    if (!/^[0-9]{6}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    try {
      const {
        data: {
          user,
        },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please login before placing your order.");
        return;
      }

      // Create Order
      const { data: order, error: orderError } =
        await supabase
          .from("orders")
          .insert({
            user_id: user.id,
            full_name: fullName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            pincode: pincode.trim(),
            total: total,
            status: "pending",
            payment_status: "pending",
          })
          .select()
          .single();

      if (orderError) {
        console.error("ORDER ERROR:", orderError);
        setError(orderError.message);
        return;
      }

      if (!order) {
        setError("Order could not be created.");
        return;
      }

      // Create Order Items
      console.log("CHECKOUT CART:", cart);
      console.log(
  "CHECKOUT SIZES:",
  cart.map((item) => ({
    product: item.products.name,
    variant: item.product_variants,
    size: item.product_variants?.size,
    price: item.product_variants?.price,
  }))
);
console.log(
  "CHECKOUT VARIANT DATA:",
  cart.map((item) => ({
    product: item.products.name,
    variantId: item.variant_id,
    variant: item.product_variants,
    size: item.product_variants?.size,
    price: item.product_variants?.price,
  }))
);
      const orderItems = cart.map((item) => ({
  order_id: order.id,
  product_id: item.products.id,
  quantity: item.quantity,
  price: Number(
    item.product_variants?.price ?? item.products.price
  ),
  size: item.product_variants?.size ?? null,
}));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("ORDER ITEMS ERROR:", itemsError);
        setError(itemsError.message);
        return;
      }

      setError("Order created successfully!");

      console.log("ORDER CREATED:", order);
      console.log("ORDER ITEMS:", orderItems);

      router.push(`/payment?orderId=${order.id}`);

    } catch (error) {
      console.error("CHECKOUT ERROR:", error);
      setError("Something went wrong. Please try again.");
    }
  }}
  className="mt-8 w-full bg-yellow-400 text-black py-3 rounded-xl font-bold"
>
  Continue to Payment
</button>

            <Link
              href="/cart"
              className="block text-center mt-4 text-zinc-400 hover:text-white transition"
            >
              Back to Cart
            </Link>

          </div>

        </div>

      </div>
    </main>
  );
}
