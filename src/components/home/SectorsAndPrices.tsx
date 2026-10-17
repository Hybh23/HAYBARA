// قسمين جنب بعض: القطاعات (روابط كبيرة لصفحاتها) والأسعار (أرخص باقة بخط كبير).
// على الموبايل ينزلوا تحت بعض. ما فيش بطاقات ولا خطوط: الفرق بينهم بالمسافة بس.

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getContent } from "@/content";
import { formatPrice, prices } from "@/data/prices";
import { localizePath, type Lang } from "@/lib/i18n";
import { Container } from "@/components/ui/Section";

/** رابط كبير بسهم: يتقلب السهم في الإنجليزي ويتحرك شوية مع الماوس */
function BigLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group flex items-center justify-between gap-4 py-3 text-[22px] font-semibold text-ink">
      <span>{children}</span>
      <ArrowLeft
        className="size-6 shrink-0 text-accent transition-transform ltr:rotate-180 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </Link>
  );
}

export function SectorsAndPrices({ lang }: { lang: Lang }) {
  const { home, site, packages, currency } = getContent(lang);
  // أرخص باقة، تتحسب لوحدها من الأسعار
  const cheapest = Math.min(...packages.map((p) => prices[p.priceKey]));
  const priceText = `${formatPrice(cheapest)} ${currency}`;
  const [before, after] = home.prices.text.split("{price}");

  return (
    <section className="bg-card py-20 sm:py-28">
      <Container className="grid gap-20 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="text-[28px] font-bold leading-[1.3] text-ink sm:text-[40px]">{home.sectors.title}</h2>
          <div className="mt-8">
            <BigLink href={localizePath("/sectors/restaurants/", lang)}>{site.sectorNav.restaurants}</BigLink>
            <BigLink href={localizePath("/sectors/clinics/", lang)}>{site.sectorNav.clinics}</BigLink>
            <BigLink href={localizePath("/contact/", lang)}>{home.sectors.storesLink}</BigLink>
          </div>
        </div>

        <div>
          <h2 className="text-[28px] font-bold leading-[1.3] text-ink sm:text-[40px]">{home.prices.title}</h2>
          {/* السعر بخط كبير: هو الدليل على كلامنا، مش زينة */}
          <p className="mt-8 font-heading text-[56px] font-extrabold leading-none text-ink sm:text-[72px]">
            <bdi>{formatPrice(cheapest)}</bdi> <span className="text-[28px] font-bold">{currency}</span>
          </p>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink">
            {before}
            <bdi>{priceText}</bdi>
            {after}
          </p>
          <div className="mt-6">
            <BigLink href={localizePath("/packages/", lang)}>{home.prices.link}</BigLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
