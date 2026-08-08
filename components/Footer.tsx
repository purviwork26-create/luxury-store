export default function Footer() {
  return (
    <footer className="bg-black border-t border-zinc-800 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-6">

        <div className="flex flex-col md:flex-row justify-between items-center">

          <div>
            <h2 className="text-3xl font-bold text-yellow-400">
              LUXERY
            </h2>

            <p className="text-zinc-400 mt-3">
              Premium Luxury Perfume Store
            </p>
          </div>

          <div className="flex gap-8 mt-8 md:mt-0">

            <a href="#" className="hover:text-yellow-400">
              Home
            </a>

            <a href="#" className="hover:text-yellow-400">
              Shop
            </a>

            <a href="#" className="hover:text-yellow-400">
              Contact
            </a>

          </div>

        </div>

        <div className="border-t border-zinc-800 mt-10 pt-6 text-center text-zinc-500">
          © 2026 Luxery Store. All Rights Reserved.
        </div>

      </div>
    </footer>
  );
}