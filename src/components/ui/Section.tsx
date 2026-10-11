// Container = العرض الأقصى والهوامش. Section = قسم بعنوان وسطر شارح وخط فاصل فوقه.

import type { ReactNode } from "react";

export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>
      {children}
    </div>
  );
}

export function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
  className = "",
  bordered = true,
}: {
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  className?: string;
  bordered?: boolean;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={`py-16 sm:py-24 ${bordered ? "border-t border-line" : ""} ${className}`}
    >
      <Container>
        {(eyebrow || title || lead) && (
          <header className="mb-10 max-w-2xl sm:mb-14">
            {eyebrow && (
              <p className="mb-3 flex items-center gap-2 text-sm font-medium text-sub">
                <span aria-hidden="true" className="inline-block h-px w-6 bg-accent" />
                {eyebrow}
              </p>
            )}
            {title && (
              <h2
                id={headingId}
                className="text-[26px] font-bold text-ink sm:text-4xl"
              >
                {title}
              </h2>
            )}
            {lead && <p className="mt-4 text-[17px] text-sub">{lead}</p>}
          </header>
        )}
        {children}
      </Container>
    </section>
  );
}
