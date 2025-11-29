"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";


const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/qr", label: "QR Codes" },
  { href: "/billing", label: "Billing" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="rounded bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
            QRCMS
          </span>
          <span className="text-sm text-muted-foreground hidden sm:inline">
            QR Code Management
          </span>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`hover:text-foreground ${pathname.startsWith(link.href)
                ? "font-semibold text-foreground"
                : "text-muted-foreground"
                }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
