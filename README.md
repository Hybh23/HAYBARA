# HYBARA — الموقع العام

موقع HYBARA التعريفي. المرجع الوحيد للبناء: [`CLAUDE.md`](./CLAUDE.md). دليل الهوية: [`docs/brand-guide.html`](./docs/brand-guide.html).

## التشغيل

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # تصدير ثابت في out/، وCloudflare Workers يخدمه (wrangler.jsonc)
npm run lint
npm run typecheck
```

## وين تتعدل الأشياء

| الشي | الملف |
|---|---|
| نصوص الصفحات | `src/content/*.ts` — الدليل الكامل في [`docs/EDITING.md`](./docs/EDITING.md) |
| واتساب، هاتف، إيميل، سوشيال، الدومين (`TODO` = مخفي) | `src/config/site.ts` |
| الأسعار والباقات | `src/data/packages.ts` |
| الخدمات | `src/data/services.ts` |
| الأعمال (فاضية لين يتوفر شغل حقيقي) | `src/data/work.ts` |
| الألوان والخطوط والزوايا (design tokens) | `src/app/globals.css` |

## التقنية

Next.js 16 (App Router، `output: 'export'`) + TypeScript + Tailwind CSS 4 + lucide-react.
Tailwind 4 ما فيهوش `tailwind.config`؛ الـtokens معرّفة في `@theme` داخل `globals.css` وتقرا من CSS variables.
