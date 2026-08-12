"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
  { name: "Dashboard", href: "/admin" },
  { name: "Products", href: "/admin/products" },
  { name: "Orders", href: "/admin/orders" },
  { name: "Customers", href: "/admin/customers" },
  { name: "Analysis", href: "/admin/analysis" },
  { name: "Coupons", href: "/admin/coupons" },
  { name: "Reviews", href: "/admin/reviews" },
  { name: "Banners", href: "/admin/banners" },
  { name: "Notifications", href: "/admin/notifications" },
  { name: "Settings", href: "/admin/settings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-50 bg-zinc-950 border-b border-zinc-800">
        <div className="max-w-[1600px] mx-auto px-4">
          <div className="flex items-center h-20 gap-6">
            
            <Link
              href="/admin"
              className="text-yellow-400 font-bold text-xl tracking-[0.2em] shrink-0"
            >
              LUXERY
            </Link>

            <nav className="flex items-center gap-1 overflow-x-auto flex-1">
              {adminLinks.map((link) => {
                const active =
                  link.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-sm transition ${
                      active
                        ? "bg-yellow-400 text-black font-semibold"
                        : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8">
        {children}
      </div>
    </div>
  );
}