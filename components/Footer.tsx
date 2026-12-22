
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-black border-t border-zinc-800 py-12">
      <div className="max-w-7xl mx-auto px-6">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* COMPANY */}
          <div>
            <div className="flex items-center gap-4">
              <img
                src="/logo.jpeg"
                alt="Kalingo Aroma"
                className="h-14 w-28 object-fill"
              />
            </div>

            <p className="text-zinc-400 text-sm mt-4">
              © 2026 Kalingo Aroma. All Rights Reserved.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-5">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3">
              <Link href="/" className="text-zinc-400 hover:text-yellow-400 transition">
                Home
              </Link>

              <Link href="/#products" className="text-zinc-400 hover:text-yellow-400 transition">
                Shop
              </Link>

              <Link href="/contact" className="text-zinc-400 hover:text-yellow-400 transition">
                Contact Us
              </Link>
            </div>
          </div>

          {/* POLICIES */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-5">
              Policies
            </h3>

            <div className="flex flex-col gap-3">
              <Link href="/terms-and-conditions" className="text-zinc-400 hover:text-yellow-400 transition">
                Terms & Conditions
              </Link>

              <Link href="/return-refund-policy" className="text-zinc-400 hover:text-yellow-400 transition">
                Return & Refund Policy
              </Link>

              <Link href="/grievance-redressal" className="text-zinc-400 hover:text-yellow-400 transition">
                Grievance Redressal
              </Link>
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
}