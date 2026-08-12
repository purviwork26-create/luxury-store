"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { supabase } from "../../../lib/supabase";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  stock: number;
  category: string | null;
  created_at: string;
};

type ProductVariant = {
  id?: string;
  product_id?: string;
  size: string;
  price: number;
  stock: number;
};

const emptyForm = {
  name: "",
  description: "",
  price: "",
  image: "",
  stock: "",
  category: "",
};

export default function AdminProductsPage() {
  const { user, loading: authLoading } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [allProductVariants, setAllProductVariants] = useState<
    ProductVariant[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [productVariants, setProductVariants] = useState<
    ProductVariant[]
  >([]);

  const [saving, setSaving] = useState(false);

  const [selectedImage, setSelectedImage] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  

  const isAdmin = user?.email === "hpnrajvi789@gmail.com";
  const filteredProducts = products.filter((product) => {
  const searchText = search.toLowerCase().trim();

  const variants = allProductVariants.filter(
    (variant) => variant.product_id === product.id
  );

  const searchableText = [
    product.name,
    product.category,
    product.description,
    product.price,
    product.stock,
    ...variants.flatMap((variant) => [
      variant.size,
      variant.price,
      variant.stock,
    ]),
  ]
    .filter((value) => value !== null && value !== undefined)
    .join(" ")
    .toLowerCase();

  return searchableText.includes(searchText);
});

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadProducts();
    }
  }, [authLoading, isAdmin]);

  async function loadProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error("ADMIN PRODUCTS LOAD ERROR:", error);
      setProducts([]);
      setLoading(false);
      return;
    }

    setProducts(data || []);

    const {
      data: variantsData,
      error: variantsError,
    } = await supabase
      .from("product_variants")
      .select("*")
      .order("created_at", {
        ascending: true,
      });

    if (variantsError) {
      console.error(
        "ALL PRODUCT VARIANTS LOAD ERROR:",
        variantsError
      );
      setAllProductVariants([]);
    } else {
      setAllProductVariants(
        (variantsData || []) as ProductVariant[]
      );
    }

    setLoading(false);
  }

  function openAddForm() {
    setEditingProduct(null);
    setForm(emptyForm);
    setProductVariants([]);
    setSelectedImage(null);
    setImagePreview("");
    setShowForm(true);
  }

  async function openEditForm(product: Product) {
    setEditingProduct(product);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      image: product.image || "",
      stock: String(product.stock ?? ""),
      category: product.category || "",
    });

    const { data, error } = await supabase
      .from("product_variants")
      .select("*")
      .eq("product_id", product.id)
      .order("created_at", {
        ascending: true,
      });

    if (error) {
      console.error(
        "PRODUCT VARIANTS LOAD ERROR:",
        error
      );
      setProductVariants([]);
    } else {
      setProductVariants(
        (data || []) as ProductVariant[]
      );
    }

    setSelectedImage(null);
    setImagePreview(product.image || "");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
    setForm(emptyForm);
    setSelectedImage(null);
    setImagePreview("");
    setProductVariants([]);
  }

  function handleImageSelect(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      return;
    }

    setSelectedImage(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  }

  async function uploadImage() {
    if (!selectedImage) {
      return form.image || null;
    }

    setUploadingImage(true);

    const fileExt = selectedImage.name.split(".").pop();

    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}.${fileExt}`;

    const filePath = `products/${fileName}`;

    const { error: uploadError } =
      await supabase.storage
        .from("product-images")
        .upload(filePath, selectedImage, {
          cacheControl: "3600",
          upsert: false,
        });

    if (uploadError) {
      console.error(
        "IMAGE UPLOAD ERROR:",
        uploadError
      );

      alert(
        "Unable to upload image. Check console."
      );

      setUploadingImage(false);
      return null;
    }

    const {
      data: publicUrlData,
    } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    setUploadingImage(false);

    return publicUrlData.publicUrl;
  }

  async function saveProduct() {
    if (!form.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (!form.price.trim()) {
      alert("Please enter product price.");
      return;
    }

    if (!form.category.trim()) {
      alert("Please enter product category.");
      return;
    }

    if (!form.stock.trim()) {
      alert("Please enter product stock.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (Number.isNaN(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }

    if (
      Number.isNaN(stock) ||
      stock < 0 ||
      !Number.isInteger(stock)
    ) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    setSaving(true);

    let imageUrl = form.image.trim() || null;

    if (selectedImage) {
      imageUrl = await uploadImage();

      if (!imageUrl) {
        setSaving(false);
        return;
      }
    }

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      image: imageUrl,
      stock,
      category: form.category.trim(),
    };

    let savedProductId = editingProduct?.id;

    if (editingProduct) {
      const { error } = await supabase
        .from("products")
        .update(productData)
        .eq("id", editingProduct.id);

      if (error) {
        console.error(
          "PRODUCT UPDATE ERROR:",
          error
        );

        alert(
          "Unable to update product. Check console."
        );

        setSaving(false);
        return;
      }

      alert("Product updated successfully!");
    } else {
      const {
        data: newProduct,
        error,
      } = await supabase
        .from("products")
        .insert(productData)
        .select("id")
        .single();

      if (error) {
        console.error(
          "PRODUCT INSERT ERROR:",
          error
        );

        alert(
          "Unable to add product. Check console."
        );

        setSaving(false);
        return;
      }

      savedProductId = newProduct?.id;

      alert("Product added successfully!");
    }

    if (savedProductId) {
      await supabase
        .from("product_variants")
        .delete()
        .eq("product_id", savedProductId);

      const validVariants =
        productVariants.filter(
          (variant) =>
            variant.size.trim() !== ""
        );

      if (validVariants.length > 0) {
        const {
          error: variantError,
        } = await supabase
          .from("product_variants")
          .insert(
            validVariants.map((variant) => ({
              product_id: savedProductId,
              size: variant.size.trim(),
              price: Number(variant.price),
              stock: Number(variant.stock),
            }))
          );

        if (variantError) {
            console.error(
            "SAVE PRODUCT VARIANTS ERROR:",
            JSON.stringify(variantError, null, 2)
            );

          alert(
                `Product saved, but sizes could not be saved.\n\n${
                    variantError.message ||
                    variantError.details ||
                    variantError.hint ||
                    "Unknown error"
                }`
                );

          setSaving(false);
          return;
        }
      }
    }

    setSaving(false);
    closeForm();
    await loadProducts();
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Delete "${product.name}"?`
    );

    if (!confirmed) return;

    const {
      error: variantDeleteError,
    } = await supabase
      .from("product_variants")
      .delete()
      .eq("product_id", product.id);
    console.log(
  "DELETE VARIANT ERROR:",
  JSON.stringify(variantDeleteError, null, 2)
);

    if (variantDeleteError) {
      console.error(
        "PRODUCT VARIANTS DELETE ERROR:",
        variantDeleteError
      );

      alert(
        "Unable to delete product sizes. Check console."
      );

      return;
    }

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      console.error(
        "PRODUCT DELETE ERROR:",
        error
      );

      alert(
        "Unable to delete product. Check console."
      );

      return;
    }

    alert("Product deleted successfully!");

    await loadProducts();
  }

  if (authLoading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        Loading admin...
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">
            Access Denied
          </h1>

          <p className="text-zinc-400">
            You are not authorized to access this page.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-10">

          <div>
            <p className="text-yellow-400 uppercase tracking-[0.25em] text-sm mb-2">
              LUXERY
            </p>

            <h1 className="text-4xl md:text-5xl font-bold">
              Products
            </h1>

            <p className="text-zinc-400 mt-2">
              Add, edit and manage your products
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="bg-yellow-400 text-black px-6 py-3 rounded-full font-bold hover:bg-yellow-300 transition"
          >
            + Add Product
          </button>

        </div>

        {/* ADD / EDIT FORM */}

        {showForm && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 mb-8">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-2xl font-bold">
                {editingProduct
                  ? "Edit Product"
                  : "Add New Product"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                className="text-zinc-400 hover:text-white text-2xl"
              >
                ✕
              </button>

            </div>

            <div className="grid md:grid-cols-2 gap-5">

              {/* NAME */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Product Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  placeholder="Royal Oud"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* PRICE */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Price
                </label>

                <input
                  type="number"
                  value={form.price}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      price: e.target.value,
                    })
                  }
                  placeholder="3499"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* CATEGORY */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Category
                </label>

                <input
                  type="text"
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value,
                    })
                  }
                  placeholder="Men / Women / Unisex"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* STOCK */}

              <div>
                <label className="block text-sm text-zinc-400 mb-2">
                  Stock
                </label>

                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      stock: e.target.value,
                    })
                  }
                  placeholder="25"
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400"
                />
              </div>

              {/* SIZES */}

              <div className="md:col-span-2 border-t border-zinc-800 pt-6">

                <div className="flex items-center justify-between mb-4">

                  <div>
                    <h3 className="text-lg font-semibold">
                      Product Sizes
                    </h3>

                    <p className="text-sm text-zinc-500 mt-1">
                      Add size, price and stock for this product.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setProductVariants([
                        ...productVariants,
                        {
                          size: "",
                          price: 0,
                          stock: 0,
                        },
                      ])
                    }
                    className="bg-yellow-400 text-black px-4 py-2 rounded-full text-sm font-semibold"
                  >
                    + Add Size
                  </button>

                </div>

                {productVariants.length === 0 && (
                  <p className="text-zinc-500 text-sm">
                    No sizes added yet.
                  </p>
                )}

                <div className="space-y-3">

                  {productVariants.map(
                    (variant, index) => (
                      <div
                        key={
                          variant.id || index
                        }
                        className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center bg-zinc-950 border border-zinc-800 rounded-2xl p-4"
                      >

                        <input
                          type="text"
                          placeholder="Size e.g. 2 ML"
                          value={variant.size}
                          onChange={(e) => {
                            const updated = [
                              ...productVariants,
                            ];

                            updated[index] = {
                              ...updated[index],
                              size: e.target.value,
                            };

                            setProductVariants(
                              updated
                            );
                          }}
                          className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                        />

                        <input
                          type="number"
                          placeholder="Price"
                          value={
                            variant.price || ""
                          }
                          onChange={(e) => {
                            const updated = [
                              ...productVariants,
                            ];

                            updated[index] = {
                              ...updated[index],
                              price: Number(
                                e.target.value
                              ),
                            };

                            setProductVariants(
                              updated
                            );
                          }}
                          className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                        />

                        <input
                          type="number"
                          placeholder="Stock"
                          value={
                            variant.stock || ""
                          }
                          onChange={(e) => {
                            const updated = [
                              ...productVariants,
                            ];

                            updated[index] = {
                              ...updated[index],
                              stock: Number(
                                e.target.value
                              ),
                            };

                            setProductVariants(
                              updated
                            );
                          }}
                          className="bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setProductVariants(
                              productVariants.filter(
                                (_, i) =>
                                  i !== index
                              )
                            );
                          }}
                          className="text-red-400 hover:text-red-300 text-sm font-semibold"
                        >
                          Remove
                        </button>

                      </div>
                    )
                  )}

                </div>

              </div>

              {/* IMAGE */}

              <div className="md:col-span-2">

                <label className="block text-sm text-zinc-400 mb-2">
                  Product Image
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-white file:mr-4 file:rounded-lg file:border-0 file:bg-yellow-400 file:px-4 file:py-2 file:font-semibold file:text-black"
                />

                <p className="text-xs text-zinc-500 mt-2">
                  JPG, PNG or WEBP. Maximum 5MB.
                </p>

                {imagePreview && (
                  <div className="mt-4">

                    <p className="text-sm text-zinc-400 mb-2">
                      Image Preview
                    </p>

                    <div className="w-40 h-40 rounded-2xl overflow-hidden bg-zinc-800 border border-zinc-700">

                      <img
                        src={imagePreview}
                        alt="Product preview"
                        className="w-full h-full object-cover"
                      />

                    </div>

                  </div>
                )}

              </div>

              {/* DESCRIPTION */}

              <div className="md:col-span-2">

                <label className="block text-sm text-zinc-400 mb-2">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  placeholder="A rich and luxurious oud fragrance."
                  className="w-full h-28 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 outline-none focus:border-yellow-400 resize-none"
                />

              </div>

            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-7">

              <button
                type="button"
                onClick={saveProduct}
                disabled={
                  saving || uploadingImage
                }
                className="bg-yellow-400 text-black px-7 py-3 rounded-full font-bold hover:bg-yellow-300 transition disabled:opacity-50"
              >
                {uploadingImage
                  ? "Uploading Image..."
                  : saving
                  ? "Saving..."
                  : editingProduct
                  ? "Update Product"
                  : "Add Product"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                className="border border-zinc-700 px-7 py-3 rounded-full font-semibold hover:bg-zinc-800 transition"
              >
                Cancel
              </button>

            </div>

          </div>
        )}

               {/* PRODUCTS */}

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">

          {/* PRODUCTS HEADER */}

          <div className="p-6 border-b border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div>
              <h2 className="text-2xl font-bold text-yellow-400">
                All Products
              </h2>

              <p className="text-zinc-500 text-sm mt-1">
                {filteredProducts.length} product
                {filteredProducts.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full md:w-64 bg-zinc-800 border border-zinc-700 rounded-full px-5 py-3 text-white outline-none focus:border-yellow-400"
              />

              <button
                type="button"
                onClick={loadProducts}
                className="border border-zinc-700 px-4 py-2 rounded-full text-sm hover:bg-zinc-800 transition"
              >
                Refresh
              </button>

            </div>

          </div>

          {/* PRODUCT LIST */}

          {loading ? (

            <div className="p-10 text-center text-zinc-400">
              Loading products...
            </div>

          ) : filteredProducts.length === 0 ? (

            <div className="p-10 text-center text-zinc-400">
              {search
                ? "No products found for your search."
                : "No products found."}
            </div>

          ) : (

            <div className="divide-y divide-zinc-800">

              {filteredProducts.map((product) => (

                <div
                  key={product.id}
                  className="p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-5"
                >

                  {/* IMAGE */}

                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-zinc-800 flex-shrink-0">

                    {product.image ? (

                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />

                    ) : (

                      <div className="w-full h-full flex items-center justify-center text-zinc-500">
                        No Image
                      </div>

                    )}

                  </div>

                  {/* INFO */}

                  <div className="flex-1 min-w-0">

                    <h3 className="text-xl font-bold">
                      {product.name}
                    </h3>

                    <p className="text-zinc-400 text-sm mt-1">
                      {product.category || "No category"}
                    </p>

                    <p className="text-yellow-400 font-semibold mt-2">
                      Starting from ₹
                      {Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <p className="text-zinc-500 text-sm mt-1">
                      Main Stock: {product.stock}
                    </p>

                    <div className="mt-3">

                      <p className="text-sm text-zinc-300 mb-2">
                        Available Sizes:
                      </p>

                      <div className="flex flex-wrap gap-2">

                        {allProductVariants
                          .filter(
                            (variant) =>
                              variant.product_id === product.id
                          )
                          .map((variant) => (

                            <span
                              key={variant.id}
                              className="px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-xs"
                            >
                              {variant.size} — ₹
                              {Number(
                                variant.price
                              ).toLocaleString("en-IN")}
                            </span>

                          ))}

                      </div>

                    </div>

                  </div>

                  {/* ACTIONS */}

                  <div className="flex gap-3">

                    <button
                      type="button"
                      onClick={() => openEditForm(product)}
                      className="border border-zinc-700 px-5 py-2.5 rounded-full font-semibold hover:bg-zinc-800 transition"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteProduct(product)}
                      className="border border-red-900 text-red-400 px-5 py-2.5 rounded-full font-semibold hover:bg-red-950 transition"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>
    </main>
  );
}