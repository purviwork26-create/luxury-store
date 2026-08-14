"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { supabase } from "../../lib/supabase";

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

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load cart
  const loadCart = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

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
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Cart loading error:", error);
        return;
      }

      setCart((data as unknown as CartItem[]) || []);
    } catch (error) {
      console.error("Cart error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Add product to cart
  const addToCart = async (productId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("Please login first.");
        return;
      }

      const { data: existingItem, error: existingError } = await supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("user_id", user.id)
        .eq("product_id", productId)
        .maybeSingle();

      if (existingError) {
        console.error("Checking cart error:", existingError);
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
          console.error("Quantity update error:", error);
          return;
        }
      } else {
        const { error } = await supabase.from("cart_items").insert({
          user_id: user.id,
          product_id: productId,
          quantity: 1,
        });

        if (error) {
          console.error("Add to cart error:", error);
          return;
        }
      }

      await loadCart();
    } catch (error) {
      console.error("Add cart error:", error);
    }
  };

  // Remove item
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

  // Increase quantity
  const increaseQuantity = async (cartItemId: string) => {
    const item = cart.find((item) => item.id === cartItemId);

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

  // Decrease quantity
  const decreaseQuantity = async (cartItemId: string) => {
    const item = cart.find((item) => item.id === cartItemId);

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

  // Clear cart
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

  // Total price
  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      return total + Number(item.products.price) * item.quantity;
    }, 0);
  };

  // Total quantity
  const getCartCount = () => {
    return cart.reduce((total, item) => {
      return total + item.quantity;
    }, 0);
  };

  // Load cart on login/session
  useEffect(() => {
  let mounted = true;

  const initCart = async () => {
    if (!mounted) return;
    await loadCart();
  };

  initCart();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(() => {
    if (mounted) {
      loadCart();
    }
  });

  return () => {
    mounted = false;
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

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}