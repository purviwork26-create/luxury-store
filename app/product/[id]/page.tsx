import { notFound } from "next/navigation";
import { products } from "../../../data/products";

type Props = {
  params: {
    id: string;
  };
};

export default function ProductPage({ params }: Props) {
  const product = products.find(
    (item) => item.id === Number(params.id)
  );

  if (!product) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-black text-white py-16 px-6">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">

        <div className="bg-zinc-900 rounded-2xl overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-[550px] object-cover"
          />
        </div>

        <div>

          <span className="text-yellow-400 uppercase">
            {product.category}
          </span>

          <h1 className="text-5xl font-bold mt-4">
            {product.name}
          </h1>

          <h2 className="text-3xl text-yellow-400 mt-6">
            ₹{product.price}
          </h2>

          <p className="text-zinc-400 mt-8 leading-8">
            {product.description}
          </p>

          <button className="mt-10 bg-yellow-400 text-black px-10 py-4 rounded-full font-semibold hover:bg-yellow-300 transition">
            Add To Cart
          </button>

        </div>

      </div>
    </main>
  );
}