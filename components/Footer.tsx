import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-black border-t border-zinc-800 py-12">
      <div className="max-w-7xl mx-auto px-6">

        <div className="flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center gap-4">
          <img
            src="/logo.jpeg"
            alt="Kalingo Aroma"
            className="h-14 w-28 object-fill"
          />

          <span className="text-zinc-400 text-sm">
            © 2026 Kalingo Aroma. All Rights Reserved.
          </span>
        </div>
          <div className="flex gap-8 mt-8 md:mt-0">

            <Link
              href="/"
              className="text-white hover:text-yellow-400 transition"
            >
              Home
            </Link>

            <Link
              href="/#products"
              className="text-white hover:text-yellow-400 transition"
            >
              Shop
            </Link>

            <Link
              href="/contact"
              className="text-white hover:text-yellow-400 transition"
            >
              Contact
            </Link>

          </div>

        </div>
      </div>
    </footer>
  );
}