import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "../context/CartContext";
import { SearchProvider } from "../context/SearchContext";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export const metadata: Metadata = {
  title: "Luxery Store",
  description: "Luxury Perfume Store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
  <AuthProvider>
    <SearchProvider>
      <CartProvider>
        <Navbar />
        {children}
      </CartProvider>
    </SearchProvider>
  </AuthProvider>
</body>
    </html>
  );
}