# HYBARA — الموقع العام

موقع HYBARA التعريفي. المرجع الوحيد للبناء: [`CLAUDE.md`](./CLAUDE.md). دليل الهوية: [`docs/brand-guide.html`](./docs/brand-guide.html).

## التشغيل

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # تصدير ثابت في out/، وCloudflare Workers يخدمه (wrangler.jsonc)
npm run lint
npm run typecheck
npm test           # الاختبارات (الموقع والـ Workers). الشرح في docs/PROJECT-MAP.md
```

## وين تتعدل الأشياء

| الشي | الملف |
|---|---|
| النصوص (عربي وإنجليزي) | `src/content/ar/` و `src/content/en/`. الدليل الكامل في [`docs/EDITING.md`](./docs/EDITING.md) |
| الأسعار | `src/data/prices.ts` |
| واتساب، هاتف، إيميل، سوشيال، الدومين (`TODO` = مخفي) | `src/config/site.ts` |
| الألوان والخطوط والزوايا (design tokens) | `src/app/globals.css` |
| خريطة المشروع كامل | [`docs/PROJECT-MAP.md`](./docs/PROJECT-MAP.md) |

## التقنية

Next.js 16 (App Router، `output: 'export'`) + TypeScript + Tailwind CSS 4 + lucide-react.
Tailwind 4 ما فيهوش `tailwind.config`؛ الـtokens معرّفة في `@theme` داخل `globals.css` وتقرا من CSS variables.
