"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useSearch } from "../context/SearchContext";
import { useAuth } from "../context/AuthContext";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const { getCartCount } = useCart();
  const { search, setSearch } = useSearch();
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const cartCount = getCartCount();

  // Get user's full name from Supabase metadata
  const userName =
    user?.user_metadata?.full_name || "Account";

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
  };

  return (
    <header className="bg-black text-white border-b border-zinc-800">
      <nav className="max-w-7xl mx-auto px-6 py-5">

        <div className="flex items-center justify-between gap-6">

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center"
          >
            <img
              src="/logo.jpeg"
              alt="Kalingo Aroma"
              className="h-12 md:h-16 w-20 md:w-28 object-fill"
            />
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-md">
            <input
              type="text"
              value={search || ""}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search perfumes..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-full px-5 py-3 text-white placeholder-zinc-500 outline-none focus:border-yellow-400 transition"
            />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">

            <Link
              href="/"
              className="text-zinc-300 hover:text-white transition"
            >
              Home
            </Link>

            <Link
              href="/about"
              className="text-zinc-300 hover:text-white transition"
            >
              About Us
            </Link>

            <Link
              href="/contact"
              className="text-zinc-300 hover:text-white transition"
            >
              Contact Us
            </Link>

            {/* Products */}
            <Link
              href="/products"
              className="text-zinc-300 hover:text-white transition"
            >
              Products
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative text-zinc-300 hover:text-white transition"
            >
              🛒 Cart

              {cartCount > 0 && (
                <span className="absolute -top-3 -right-4 bg-yellow-400 text-black text-xs font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* My Orders */}
            <Link
              href="/orders"
              className="text-zinc-300 hover:text-white transition"
            >
              My Orders
            </Link>

            {/* Logged In */}
            {user ? (
              <>
                <span className="text-zinc-300 text-sm max-w-[150px] truncate">
                  {userName}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="border border-zinc-700 text-white px-5 py-2.5 rounded-full font-semibold hover:bg-zinc-800 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-zinc-300 hover:text-white transition"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="bg-white text-black px-5 py-2.5 rounded-full font-semibold hover:bg-gray-200 transition"
                >
                  Register
                </Link>
              </>
            )}

          </div>

          {/* Mobile Cart + Menu */}
          <div className="flex md:hidden items-center gap-4">

            <Link
              href="/cart"
              className="relative text-xl"
            >
              🛒

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-yellow-400 text-black text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-white text-2xl"
            >
              ☰
            </button>

          </div>

        </div>

        {/* Mobile Search */}
        <div className="md:hidden mt-4">
          <input
            type="text"
            value={search || ""}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search perfumes..."
            className="w-full bg-zinc-900 border border-zinc-700 rounded-full px-5 py-3 text-white placeholder-zinc-500 outline-none focus:border-yellow-400 transition"
          />
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden mt-4 border-t border-zinc-800 pt-4 flex flex-col gap-4">

            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="text-zinc-300 hover:text-white"
            >
              Home
            </Link>

            <Link
              href="/about"
              onClick={() => setMenuOpen(false)}
              className="text-zinc-300 hover:text-white"
            >
              About Us
            </Link>

            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="text-zinc-300 hover:text-white"
            >
              Contact Us
            </Link>

            {/* Products */}
            <Link
              href="/products"
              onClick={() => setMenuOpen(false)}
              className="text-zinc-300 hover:text-white"
            >
              Products
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="text-zinc-300 hover:text-white"
            >
              Cart ({cartCount})
            </Link>

            {/* My Orders */}
            <Link
              href="/orders"
              onClick={() => setMenuOpen(false)}
              className="text-zinc-300 hover:text-white"
            >
              My Orders
            </Link>

            {/* Logged In */}
            {user ? (
              <>
                <span className="text-zinc-300 text-sm">
                  {userName}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-red-400 hover:text-red-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="text-zinc-300 hover:text-white"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="text-zinc-300 hover:text-white"
                >
                  Register
                </Link>
              </>
            )}

          </div>
        )}

      </nav>
    </header>
  );
}