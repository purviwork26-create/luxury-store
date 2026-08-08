import { supabase } from "./supabase";

export async function addToCart(userId: string, product: any) {
  // Check if product already exists
  const { data: existing } = await supabase
    .from("cart")
    .select("*")
    .eq("user_id", userId)
    .eq("product_id", product.id)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("cart")
      .update({
        quantity: existing.quantity + 1,
      })
      .eq("id", existing.id);
  } else {
    await supabase.from("cart").insert({
      user_id: userId,
      product_id: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: 1,
    });
  }
}

export async function getCart(userId: string) {
  const { data, error } = await supabase
    .from("cart")
    .select("*")
    .eq("user_id", userId);

  console.log("Supabase User ID:", userId);
  console.log("Supabase Data:", data);
  console.log("Supabase Error:", error);

  if (error) throw error;

  return data;
}
export async function deleteCartItem(id: string) {
  await supabase
    .from("cart")
    .delete()
    .eq("id", id);
}

export async function increaseQuantity(id: string, quantity: number) {
  await supabase
    .from("cart")
    .update({
      quantity: quantity + 1,
    })
    .eq("id", id);
}

export async function decreaseQuantity(id: string, quantity: number) {
  if (quantity <= 1) {
    await deleteCartItem(id);
    return;
  }

  await supabase
    .from("cart")
    .update({
      quantity: quantity - 1,
    })
    .eq("id", id);
}
