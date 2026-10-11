// قائمة الموبايل اللي تنفتح من زر ☰. تتسكر وحدها لما تتبدل الصفحة أو تضغطي Escape.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Menu, X } from "lucide-react";
import { navItems, sectorLinks } from "@/config/site";
import { isCurrentPage } from "@/lib/is-current-page";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();

  // تتسكر القائمة لما تتبدل الصفحة
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [...navItems.slice(0, 2), ...sectorLinks, ...navItems.slice(2)];

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "سكّر القائمة" : "افتح القائمة"}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-11 items-center justify-center rounded-md text-ink hover:bg-line/60"
      >
        {open ? (
          <X className="size-6" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Menu className="size-6" strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-bg shadow-[0_12px_24px_-16px_rgb(0_0_0/.25)]"
      >
        <nav aria-label="القائمة الرئيسية للموبايل" className="mx-auto max-w-6xl px-5 py-3">
          <ul className="divide-y divide-line">
            {links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrentPage(pathname, item.href) ? "page" : undefined}
                  className="flex py-3.5 text-[17px] text-ink aria-[current=page]:font-semibold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
