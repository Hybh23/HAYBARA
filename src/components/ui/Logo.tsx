// الشعار بحالاته الثلاثة: primary، secondary، icon. دايماً dir=ltr باش ما يتقلبش.

type LogoVariant = "primary" | "secondary" | "icon";

/** العلامة: دايرتين مربوطتين بخط مايل. ما تتقلبش في RTL. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="30" cy="30" r="15" fill="currentColor" />
      <circle cx="70" cy="70" r="15" fill="currentColor" />
      <rect
        x="15"
        y="43"
        width="70"
        height="14"
        rx="7"
        fill="currentColor"
        transform="rotate(45 50 50)"
      />
    </svg>
  );
}

const variants: Record<Exclude<LogoVariant, "icon">, { mark: string; word: string }> = {
  // Primary: لخلفية فاتحة. في الوضع الداكن يتبع التوكنز (الإندكو الفاتح والنص الفاتح).
  primary: { mark: "text-accent", word: "text-ink" },
  // Secondary: لخلفية داكنة ثابتة
  secondary: { mark: "text-brand-paper", word: "text-brand-paper" },
};

export function Logo({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: LogoVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  if (variant === "icon") {
    const box = { sm: "size-10", md: "size-16", lg: "size-24" }[size];
    return (
      <span
        dir="ltr"
        role="img"
        aria-label="HYBARA"
        className={`inline-flex items-center justify-center rounded-[16px] bg-accent text-on-accent ${box} ${className}`}
      >
        <LogoMark className="size-1/2" />
      </span>
    );
  }

  const v = variants[variant];
  const mark = { sm: "size-6", md: "size-7", lg: "size-10" }[size];
  const word = { sm: "text-base", md: "text-lg", lg: "text-2xl" }[size];

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-2 ${className}`}
      role="img"
      aria-label="HYBARA"
    >
      <LogoMark className={`${mark} ${v.mark}`} />
      <span
        aria-hidden="true"
        className={`font-brand font-bold tracking-[.05em] ${word} ${v.word}`}
      >
        HYBARA
      </span>
    </span>
  );
}
