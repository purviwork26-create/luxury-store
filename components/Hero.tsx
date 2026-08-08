export default function Hero() {
  return (
    <section
      className="relative h-screen bg-cover bg-center flex items-center justify-center"
      style={{
        backgroundImage: "url('/images/hero.jpg')",
      }}
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/70"></div>

      {/* Content */}
      <div className="relative z-10 text-center px-6">

        <p className="text-yellow-400 uppercase tracking-[10px] text-sm">
          Premium Fragrance
        </p>

        <h1 className="text-6xl md:text-7xl font-bold text-white mt-6 leading-tight">
          Discover Your <br />
          Signature Scent
        </h1>

        <p className="text-gray-300 text-lg mt-6 max-w-2xl mx-auto">
          Experience handcrafted luxury perfumes designed for elegance,
          confidence and unforgettable moments.
        </p>

        <button className="mt-10 bg-yellow-400 hover:bg-yellow-300 transition px-8 py-4 rounded-full text-black font-bold">
          Shop Collection
        </button>

      </div>
    </section>
  );
}