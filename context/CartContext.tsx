"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { supabase } from "../lib/supabase";

// =========================
// TYPES
// =========================

interface CartProduct {
  id: string;
  name: string;
  price: number;
  image: string | null;
}

interface CartVariant {
  id: string;
  size: string;
  price: number;
  stock: number;
}

interface CartItem {
  id: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  products: CartProduct;
  product_variants: CartVariant | null;
}

interface CartContextType {
  cart: CartItem[];
  loading: boolean;

  addToCart: (
    productId: string,
    variantId: string
  ) => Promise<void>;

  removeFromCart: (
    cartItemId: string
  ) => Promise<void>;

  increaseQuantity: (
    cartItemId: string
  ) => Promise<void>;

  decreaseQuantity: (
    cartItemId: string
  ) => Promise<void>;

  clearCart: () => Promise<void>;

  getCartTotal: () => number;
  getCartCount: () => number;
}

// =========================
// CONTEXT
// =========================

const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

// =========================
// PROVIDER
// =========================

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

      if (!user) {
        setCart([]);
        return;
      }

      // Get cart items
      const {
        data: cartData,
        error: cartError,
      } = await supabase
        .from("cart_items")
        .select(`
          id,
          product_id,
          variant_id,
          quantity,
          created_at,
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

      if (cartError) {
        console.error(
          "Load cart error:",
          cartError.message
        );

        setCart([]);
        return;
      }

      if (!cartData || cartData.length === 0) {
        setCart([]);
        return;
      }

      // =========================
      // GET VARIANT IDS
      // =========================

      const variantIds = cartData
        .map((item) => item.variant_id)
        .filter(
          (id): id is string => Boolean(id)
        );

      let variantData: CartVariant[] = [];

      // =========================
      // LOAD VARIANTS
      // =========================

      if (variantIds.length > 0) {
        const {
          data,
          error: variantError,
        } = await supabase
          .from("product_variants")
          .select(`
            id,
            size,
            price,
            stock
          `)
          .in("id", variantIds);

        if (variantError) {
          console.error(
            "Load variants error:",
            variantError.message
          );
        } else {
          variantData =
            (data || []) as CartVariant[];
        }
      }

      // =========================
      // COMBINE CART + VARIANT
      // =========================

      const finalCart = cartData.map(
        (item: any) => {
          const variant =
            variantData.find(
              (v) =>
                v.id === item.variant_id
            ) || null;

          return {
            ...item,
            product_variants: variant,
          };
        }
      );

      setCart(
        finalCart as CartItem[]
      );
    } catch (error) {
      console.error(
        "Cart error:",
        error
      );

      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // ADD TO CART
  // =========================

  const addToCart = async (
    productId: string,
    variantId: string
  ) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("Please login first.");
        return;
      }

      if (!productId) {
        alert("Product not found.");
        return;
      }

      if (!variantId) {
        alert("Please select a size first.");
        return;
      }

      // =========================
      // CHECK EXISTING ITEM
      // =========================

      const {
        data: existingItem,
        error: checkError,
      } = await supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("user_id", user.id)
        .eq("product_id", productId)
        .eq("variant_id", variantId)
        .maybeSingle();

      if (checkError) {
        console.error(
          "CHECK CART ERROR MESSAGE:",
          checkError.message
        );

        console.error(
          "CHECK CART ERROR DETAILS:",
          checkError.details
        );

        console.error(
          "CHECK CART ERROR HINT:",
          checkError.hint
        );

        console.error(
          "CHECK CART ERROR CODE:",
          checkError.code
        );

        alert(
          `Cart check failed: ${
            checkError.message
          }`
        );

        return;
      }

      // =========================
      // EXISTING PRODUCT + SIZE
      // =========================

      if (existingItem) {
        const {
          error: updateError,
        } = await supabase
          .from("cart_items")
          .update({
            quantity:
              existingItem.quantity + 1,
          })
          .eq("id", existingItem.id)
          .eq("user_id", user.id);

        if (updateError) {
          console.error(
            "Update cart error message:",
            updateError.message
          );

          console.error(
            "Update cart error details:",
            updateError.details
          );

          console.error(
            "Update cart error hint:",
            updateError.hint
          );

          console.error(
            "Update cart error code:",
            updateError.code
          );

          alert(
            `Unable to update cart: ${
              updateError.message
            }`
          );

          return;
        }
      }

      // =========================
      // NEW PRODUCT + SIZE
      // =========================

      else {
        const {
          error: insertError,
        } = await supabase
          .from("cart_items")
          .insert({
            user_id: user.id,
            product_id: productId,
            variant_id: variantId,
            quantity: 1,
          });

        if (insertError) {
          console.error(
            "INSERT CART ERROR MESSAGE:",
            insertError.message
          );

          console.error(
            "INSERT CART ERROR DETAILS:",
            insertError.details
          );

          console.error(
            "INSERT CART ERROR HINT:",
            insertError.hint
          );

          console.error(
            "INSERT CART ERROR CODE:",
            insertError.code
          );

          alert(
            `Unable to add to cart: ${
              insertError.message
            }`
          );

          return;
        }
      }

      // =========================
      // RELOAD CART
      // =========================

      await loadCart();

      console.log(
        "Cart added successfully:",
        {
          productId,
          variantId,
        }
      );
    } catch (error) {
      console.error(
        "Add to cart error:",
        error
      );
    }
  };

  // =========================
  // REMOVE ITEM
  // =========================

  const removeFromCart = async (
    cartItemId: string
  ) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return;
    }

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId)
      .eq("user_id", user.id);

    if (error) {
      console.error(
        "Remove cart error:",
        error.message
      );

      return;
    }

    await loadCart();
  };

  // =========================
  // INCREASE QUANTITY
  // =========================

  const increaseQuantity = async (
    cartItemId: string
  ) => {
    const item = cart.find(
      (item) => item.id === cartItemId
    );

    if (!item) {
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return;
    }

    const { error } = await supabase
      .from("cart_items")
      .update({
        quantity:
          item.quantity + 1,
      })
      .eq("id", cartItemId)
      .eq("user_id", user.id);

    if (error) {
      console.error(
        "Increase quantity error:",
        error.message
      );

      return;
    }

    await loadCart();
  };

  // =========================
  // DECREASE QUANTITY
  // =========================

  const decreaseQuantity = async (
    cartItemId: string
  ) => {
    const item = cart.find(
      (item) => item.id === cartItemId
    );

    if (!item) {
      return;
    }

    if (item.quantity <= 1) {
      await removeFromCart(cartItemId);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return;
    }

    const { error } = await supabase
      .from("cart_items")
      .update({
        quantity:
          item.quantity - 1,
      })
      .eq("id", cartItemId)
      .eq("user_id", user.id);

    if (error) {
      console.error(
        "Decrease quantity error:",
        error.message
      );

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
      console.error(
        "Clear cart error:",
        error.message
      );

      return;
    }

    setCart([]);
  };

  // =========================
  // CART TOTAL
  // =========================

  const getCartTotal = () => {
    return cart.reduce(
      (total, item) => {
        const price =
          item.product_variants
            ? Number(
                item.product_variants.price
              )
            : Number(
                item.products.price
              );

        return (
          total +
          price * item.quantity
        );
      },
      0
    );
  };

  // =========================
  // CART COUNT
  // =========================

  const getCartCount = () => {
    return cart.reduce(
      (total, item) =>
        total + item.quantity,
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
    } =
      supabase.auth.onAuthStateChange(
        () => {
          loadCart();
        }
      );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // =========================
  // PROVIDER
  // =========================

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
  const context =
    useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}