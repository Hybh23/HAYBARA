// الشريط اللي فوق في كل صفحة: اللوقو، القائمة، زر الوضع الداكن، وزر واتساب (على الشاشات الكبيرة).

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { navItems, whatsappLink } from "@/config/site";
import { shared } from "@/content/shared";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";

export function Header() {
  const wa = whatsappLink();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" aria-label="HYBARA — الرئيسية" className="rounded-sm">
          <Logo size="sm" />
        </Link>

        <nav aria-label="القائمة الرئيسية" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          {wa && (
            <span className="hidden sm:block">
              <Button href={wa} external className="h-10 px-4 text-sm">
                <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
                {shared.header.whatsappButton}
              </Button>
            </span>
          )}
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
