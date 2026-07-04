"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", icon: "dashboard", label: "Overview" },
  { href: "/marketplace", icon: "account_balance_wallet", label: "Trade Assets" },
  { href: "/tokenization", icon: "token", label: "Tokenization" },
  { href: "/lc", icon: "verified_user", label: "Compliance" },
  { href: "/score", icon: "account_balance", label: "Vault" },
];

export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="bg-surface-container-low border-r border-outline-variant h-screen w-64 sticky top-16 hidden md:flex flex-col py-6 px-1 z-40">
      <div className="px-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-on-primary">
            <span className="material-symbols-outlined text-sm">account_balance</span>
          </div>
          <div>
            <h3 className="text-sm font-black text-on-surface leading-tight">FijnX Institutional</h3>
            <p className="text-on-surface-variant text-[11px]">SME Trade Finance</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-2">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all text-sm font-medium ${
                active
                  ? "bg-secondary-container text-on-secondary-container border-l-4 border-secondary"
                  : "text-on-surface-variant hover:bg-surface-variant/50 hover:translate-x-1"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="font-mono text-xs tracking-wide">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-4 mt-auto mb-4">
        <Link
          href="/tokenization"
          className="w-full bg-secondary text-on-secondary py-3 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-secondary/20 transition-all text-sm"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Tokenize Invoice
        </Link>
      </div>

      <div className="px-2 border-t border-outline-variant pt-4 space-y-1">
        <button className="w-full flex items-center gap-4 text-on-surface-variant p-3 hover:bg-surface-variant/50 rounded-xl transition-all text-sm">
          <span className="material-symbols-outlined text-[20px]">help_outline</span>
          <span className="font-mono text-xs tracking-wide">Help Center</span>
        </button>
        <button className="w-full flex items-center gap-4 text-on-surface-variant p-3 hover:bg-surface-variant/50 rounded-xl transition-all text-sm">
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span className="font-mono text-xs tracking-wide">Log Out</span>
        </button>
      </div>
    </aside>
  );
}
