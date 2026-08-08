"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { supabase } from "../lib/supabase";

interface CartProduct {
  id: string;
  name: string;
  price: number;
  image: string | null;
}

interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  products: CartProduct;
}

interface CartContextType {
  cart: CartItem[];
  loading: boolean;

  addToCart: (productId: string) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;

  increaseQuantity: (cartItemId: string) => Promise<void>;
  decreaseQuantity: (cartItemId: string) => Promise<void>;

  clearCart: () => Promise<void>;

  getCartTotal: () => number;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // =========================
  // LOAD CART
  // =========================

  const loadCart = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      // User not logged in
      if (!user) {
        setCart([]);
        return;
      }

      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          id,
          product_id,
          quantity,
          products (
            id,
            name,
            price,
            image
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        console.error("Load cart error:", error);
        setCart([]);
        return;
      }

      setCart((data as unknown as CartItem[]) || []);
    } catch (error) {
      console.error("Cart error:", error);
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // ADD TO CART
  // =========================

  const addToCart = async (productId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("Please login first.");
        return;
      }

      const { data: existingItem, error: checkError } =
        await supabase
          .from("cart_items")
          .select("id, quantity")
          .eq("user_id", user.id)
          .eq("product_id", productId)
          .maybeSingle();

      if (checkError) {
  console.error("CHECK CART ERROR MESSAGE:", checkError.message);
  console.error("CHECK CART ERROR DETAILS:", checkError.details);
  console.error("CHECK CART ERROR HINT:", checkError.hint);
  console.error("CHECK CART ERROR CODE:", checkError.code);

  alert(
    `Cart Error:\n${checkError.message || "Unknown Supabase error"}`
  );

  return;
}

      if (existingItem) {
        const { error } = await supabase
          .from("cart_items")
          .update({
            quantity: existingItem.quantity + 1,
          })
          .eq("id", existingItem.id);

        if (error) {
          console.error("Update cart error:", error);
          return;
        }
      } else {
        const { error } = await supabase
          .from("cart_items")
          .insert({
            user_id: user.id,
            product_id: productId,
            quantity: 1,
          });

        if (error) {
          console.error("Insert cart error:", error);
          return;
        }
      }

      await loadCart();
    } catch (error) {
      console.error("Add to cart error:", error);
    }
  };

  // =========================
  // REMOVE ITEM
  // =========================

  const removeFromCart = async (cartItemId: string) => {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId);

    if (error) {
      console.error("Remove cart error:", error);
      return;
    }

    await loadCart();
  };

  // =========================
  // INCREASE
  // =========================

  const increaseQuantity = async (cartItemId: string) => {
    const item = cart.find(
      (item) => item.id === cartItemId
    );

    if (!item) return;

    const { error } = await supabase
      .from("cart_items")
      .update({
        quantity: item.quantity + 1,
      })
      .eq("id", cartItemId);

    if (error) {
      console.error("Increase quantity error:", error);
      return;
    }

    await loadCart();
  };

  // =========================
  // DECREASE
  // =========================

  const decreaseQuantity = async (cartItemId: string) => {
    const item = cart.find(
      (item) => item.id === cartItemId
    );

    if (!item) return;

    if (item.quantity <= 1) {
      await removeFromCart(cartItemId);
      return;
    }

    const { error } = await supabase
      .from("cart_items")
      .update({
        quantity: item.quantity - 1,
      })
      .eq("id", cartItemId);

    if (error) {
      console.error("Decrease quantity error:", error);
      return;
    }

    await loadCart();
  };

  // =========================
  // CLEAR CART
  // =========================

  const clearCart = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setCart([]);
      return;
    }

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      console.error("Clear cart error:", error);
      return;
    }

    setCart([]);
  };

  // =========================
  // CART TOTAL
  // =========================

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      return (
        total +
        Number(item.products.price) *
          item.quantity
      );
    }, 0);
  };

  // =========================
  // CART COUNT
  // =========================

  const getCartCount = () => {
    return cart.reduce(
      (total, item) => total + item.quantity,
      0
    );
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    loadCart();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadCart();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,

        addToCart,
        removeFromCart,

        increaseQuantity,
        decreaseQuantity,

        clearCart,

        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// =========================
// USE CART HOOK
// =========================

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}