// الشريط اللي فوق في كل صفحة: اللوقو، القائمة، زر اللغة، زر الوضع الداكن، وزر واتساب (على الشاشات الكبيرة).

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { navItems, sectorLinks, whatsappLink } from "@/config/site";
import { getContent } from "@/content";
import { localizePath, type Lang } from "@/lib/i18n";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";

export function Header({ lang }: { lang: Lang }) {
  const { site, shared } = getContent(lang);
  const wa = whatsappLink(site.whatsappMessage);

  const links = navItems.map((n) => ({ href: localizePath(n.path, lang), label: site.nav[n.key] }));
  const sectors = sectorLinks.map((s) => ({ href: localizePath(s.path, lang), label: site.sectorNav[s.key] }));
  // قائمة الموبايل: أول رابطين، بعدهم القطاعات، بعدهم الباقي
  const mobileLinks = [...links.slice(0, 2), ...sectors, ...links.slice(2)];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href={localizePath("/", lang)} aria-label={`HYBARA — ${site.ui.home}`} className="flex min-h-11 items-center rounded-sm">
          <Logo size="sm" />
        </Link>

        <nav aria-label={site.ui.mainMenu} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitch label={site.ui.switchLanguage} ariaLabel={site.ui.switchLanguageLabel} />
          <ThemeToggle label={site.ui.toggleTheme} />
          {wa && (
            <span className="hidden sm:block">
              <Button href={wa} external className="h-10 px-4 text-sm">
                <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
                {shared.header.whatsappButton}
              </Button>
            </span>
          )}
          <MobileMenu
            links={mobileLinks}
            labels={{ open: site.ui.openMenu, close: site.ui.closeMenu, menu: site.ui.mainMenu }}
          />
        </div>
      </div>
    </header>
  );
}
