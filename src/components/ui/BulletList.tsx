// قائمة نقاط صغيرة بلون الإندكو.

/** قائمة بنقاط صغيرة بالإندكو */
export function BulletList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-2.5 text-[15px] text-ink ${className}`}>
      {items.map((x) => (
        <li key={x} className="flex gap-2.5">
          <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}
