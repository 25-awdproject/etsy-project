
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const navLinks = [
  { name: "Dashboard", href: "/" },
  { name: "Shop Analyzer", href: "/shop-analyzer" },
  { name: "Product Research", href: "/product-research" },
  { name: "Keyword Research", href: "/keyword-research" },
];

export default function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "/login";
};

  return (
    <header className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950 text-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="text-xl font-bold">
          Etsy<span className="text-orange-400">Analyzer</span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-orange-400"
            >
              {link.name}
            </Link>
          ))}

          <button
            onClick={handleLogout}
            className="rounded-lg bg-orange-500 px-4 py-2 font-medium text-white transition hover:bg-orange-600"
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
}
