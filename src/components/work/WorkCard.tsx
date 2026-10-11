// بطاقة مشروع واحد في الأعمال. تقرا من src/data/work.ts.

import type { WorkItem } from "@/data/work";

/** جاهز لبيانات حقيقية: الاسم، المجال، الهدف، الخدمات، الصور، النتائج بالأرقام، وشهادة العميل */
export function WorkCard({ item }: { item: WorkItem }) {
  const cover = item.images[0];
  return (
    <article className="overflow-hidden rounded-lg border border-line bg-card">
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover.src}
          alt={cover.alt}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover"
        />
      )}
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-sub">
          <span>{item.sector}</span>
          {item.demo && (
            <span className="rounded-full border border-line px-2.5 py-0.5 font-medium text-ink">
              مشروع تجريبي
            </span>
          )}
        </div>
        <h3 className="mt-2 text-lg font-bold text-ink">{item.name}</h3>
        <p className="mt-2 text-[15px] text-sub">{item.goal}</p>
        {item.results.length > 0 && (
          <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5">
            {item.results.map((r) => (
              <div key={r.label}>
                <dt className="sr-only">{r.label}</dt>
                <dd className="en text-2xl font-bold text-ink" dir="ltr">{r.value}</dd>
                <dd className="text-xs text-sub">{r.label}</dd>
              </div>
            ))}
          </dl>
        )}
        {item.testimonial && (
          <blockquote className="mt-5 border-s-2 border-accent ps-4 text-[15px] text-ink">
            «{item.testimonial.quote}»
            <footer className="mt-2 text-sm text-sub">
              {item.testimonial.author}
              {item.testimonial.role && ` — ${item.testimonial.role}`}
            </footer>
          </blockquote>
        )}
      </div>
    </article>
  );
}
