// رابط في قائمة الهيدر، يتعلّم بخط تحته لما تكوني في نفس الصفحة.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isCurrentPage } from "@/lib/is-current-page";

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = isCurrentPage(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="relative rounded-sm px-3 py-2 text-[15px] text-sub transition-colors hover:text-ink aria-[current=page]:text-ink after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-accent after:transition-transform aria-[current=page]:after:scale-x-100"
    >
      {children}
    </Link>
  );
}
