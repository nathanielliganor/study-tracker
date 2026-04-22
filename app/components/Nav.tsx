"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/sessions", label: "Sessions" },
  { href: "/notes", label: "Notes" },
  { href: "/topics", label: "Topics" },
  { href: "/settings", label: "Settings" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b px-6 py-3 flex items-center gap-6">
      <span className="font-bold text-blue-600 mr-4">Study Tracker</span>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`text-sm font-medium ${
            pathname.startsWith(link.href)
              ? "text-blue-600"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          {link.label}
        </Link>
      ))}
      <form action={logout} className="ml-auto">
        <button
          type="submit"
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          Logout
        </button>
      </form>
    </nav>
  );
}
