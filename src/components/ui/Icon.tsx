// غلاف لأيقونات lucide-react باش كلهم يطلعوا بنفس السُمك (1.75) ونفس اللون.

import type { LucideIcon } from "lucide-react";

/** أيقونات outline موحدة: stroke 1.75، لون النص. */
export function Icon({
  icon: I,
  className = "size-6",
  label,
}: {
  icon: LucideIcon;
  className?: string;
  label?: string;
}) {
  return (
    <I
      className={`shrink-0 text-ink ${className}`}
      strokeWidth={1.75}
      absoluteStrokeWidth={false}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    />
  );
}
