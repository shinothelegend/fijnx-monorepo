"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/tokenization", label: "Tokenization" },
  { href: "/lc", label: "Letter of Credit" },
];

export function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="w-full h-16 sticky top-0 z-50 bg-surface-container-lowest border-b border-outline-variant shadow-sm flex items-center justify-between px-8">
      {/* Logo + Nav Links */}
      <div className="flex items-center gap-8">
        <Link href="/" className="text-2xl font-black text-primary tracking-tight">
          FijnX
        </Link>
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-primary border-b-2 border-secondary font-semibold pb-1"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Right: search + actions */}
      <div className="flex items-center gap-3">
        <div className="relative hidden lg:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
            search
          </span>
          <input
            className="bg-surface-container-low border-none rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-secondary/20 w-64 transition-all outline-none"
            placeholder="Search assets..."
            type="text"
          />
        </div>
        <button className="material-symbols-outlined p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-colors">
          notifications
        </button>
        <button className="material-symbols-outlined p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full transition-colors">
          settings
        </button>
        <ConnectButton
          accountStatus="avatar"
          chainStatus="none"
          showBalance={false}
        />
        <Link
          href="/tokenization"
          className="bg-primary text-on-primary px-4 py-2 rounded-xl font-semibold text-sm hover:opacity-90 active:scale-95 transition-all"
        >
          New Transaction
        </Link>
      </div>
    </nav>
  );
}
