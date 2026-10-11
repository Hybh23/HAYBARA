// قالب صفحة 404 (الرابط مش موجود). يستعمله src/app/global-not-found.tsx
// فيها اللغتين مع بعض، لأن ما نعرفوش الزائر جاي من أي لغة.

import { getContent } from "@/content";
import { Container } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";

export function NotFoundPage() {
  const ar = getContent("ar").pages.notFound;
  const en = getContent("en").pages.notFound;
  return (
    <section className="py-24 sm:py-32">
      <Container className="text-center">
        <LogoMark className="mx-auto size-14 text-accent" />
        <p className="en mt-6 text-sm text-sub">404</p>
        <h1 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">{ar.title}</h1>
        <p className="mt-3 text-[17px] text-sub">{ar.text}</p>
        <div dir="ltr" lang="en" className="mt-8 border-t border-line pt-8">
          <p className="text-xl font-bold text-ink">{en.title}</p>
          <p className="mt-2 text-[15px] text-sub">{en.text}</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/">{ar.homeButton}</Button>
          <Button href="/en/" variant="secondary">
            <span lang="en">{en.homeButton}</span>
          </Button>
        </div>
      </Container>
    </section>
  );
}
