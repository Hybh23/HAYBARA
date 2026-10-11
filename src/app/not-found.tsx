// صفحة 404: تظهر لما الرابط مش موجود.

import { pages } from "@/content/pages";
import { Container } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";

export default function NotFound() {
  const t = pages.notFound;
  return (
    <section className="py-24 sm:py-32">
      <Container className="text-center">
        <LogoMark className="mx-auto size-14 text-accent" />
        <p className="en mt-6 text-sm text-sub">404</p>
        <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">{t.title}</h1>
        <p className="mt-3 text-[17px] text-sub">{t.text}</p>
        <div className="mt-8 flex justify-center">
          <Button href="/">{t.homeButton}</Button>
        </div>
      </Container>
    </section>
  );
}
