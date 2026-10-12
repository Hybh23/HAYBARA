// نموذج التواصل. ما يبعتش لسيرفر: يجمع البيانات ويفتح واتساب والرسالة مكتوبة جاهزة.

"use client";

import { useId, useState, type FormEvent } from "react";
import type { pages } from "@/content/ar/pages";

/** نصوص النموذج: تجي من الصفحة باللغة الصحيحة */
type FormText = typeof pages.contact.form;

/**
 * نموذج تواصل بلا سيرفر: يجمع البيانات ويفتح واتساب برسالة جاهزة.
 * لو رقم واتساب مش موجود ويوجد إيميل، يفتح الإيميل بدله.
 */
export function ContactForm({
  text: t,
  whatsappNumber,
  email,
  defaultAudit = false,
}: {
  text: FormText;
  whatsappNumber: string | null;
  email: string | null;
  defaultAudit?: boolean;
}) {
  const id = useId();
  const [audit, setAudit] = useState(defaultAudit);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const lines = [
      audit ? t.auditGreeting : t.greeting,
      `${t.name}: ${data.get("name")}`,
      `${t.phone}: ${data.get("phone")}`,
      `${t.projectType}: ${data.get("type")}`,
      data.get("message") ? `${t.message}: ${data.get("message")}` : "",
    ].filter(Boolean);
    const text = lines.join("\n");

    if (whatsappNumber) {
      window.open(
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer",
      );
    } else if (email) {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(t.emailSubject)}&body=${encodeURIComponent(text)}`;
    }
  }

  const field =
    "mt-2 block w-full rounded-md border border-line bg-bg px-4 py-3 text-[16px] text-ink placeholder:text-sub/80 focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <form onSubmit={onSubmit} className="space-y-5" aria-describedby={`${id}-note`}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink">
          {t.name}
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="block text-sm font-medium text-ink">
          {t.phone}
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            dir="ltr"
            className={`${field} text-end`}
          />
        </label>
      </div>
      <label className="block text-sm font-medium text-ink">
        {t.projectType}
        <select name="type" required defaultValue="" className={field}>
          <option value="" disabled>
            {t.chooseType}
          </option>
          {t.projectTypes.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-ink">
        {t.message}
        <textarea name="message" rows={4} placeholder={t.messagePlaceholder} className={field} />
      </label>
      <label className="flex cursor-pointer items-center gap-3 text-[15px] text-ink">
        <input
          type="checkbox"
          checked={audit}
          onChange={(e) => setAudit(e.target.checked)}
          className="size-5 accent-[var(--accent)]"
        />
        {t.audit}
      </label>
      <button
        type="submit"
        className="inline-flex h-13 w-full items-center justify-center rounded-md bg-accent px-6 font-medium text-on-accent transition hover:brightness-110 sm:w-auto"
      >
        {whatsappNumber ? t.submit : t.submitEmail}
      </button>
      <p id={`${id}-note`} className="text-sm text-sub">
        {t.note}
      </p>
    </form>
  );
}
