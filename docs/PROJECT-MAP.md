# خريطة المشروع

ملف واحد تفهمي منه المشروع كامل: وين كل حاجة، وكيف تمشي.

## الفكرة في سطرين

الموقع **Next.js** يتحول وقت البناء لملفات HTML ثابتة (مجلد `out/`)، بلا سيرفر ولا قاعدة بيانات.
**Cloudflare Workers** ياخذ المجلد هذا ويعرضه على `hybara.net.ly`. كل ما يندمج شي في `main`، يتعاود البناء والنشر وحده.

## المجلدات

```
src/
├── app/            ← الصفحات. كل مجلد = رابط. مثلاً app/packages/page.tsx = /packages
├── content/        ← نصوص الصفحات (العناوين، الأزرار، الفقرات). أكثر مكان حتعدّلي فيه
├── data/           ← بيانات منظمة: الخدمات، الأسعار، القطاعات، الخطوات، الأعمال
├── config/site.ts  ← واتساب، الهاتف، الإيميل، السوشيال، الدومين
├── components/     ← قطع التصميم
│   ├── ui/         ← قطع صغيرة تتكرر: Button, Card, Logo, Section ...
│   ├── layout/     ← الهيدر، الفوتر، القائمة، زر الوضع الداكن
│   ├── home/       ← أقسام الصفحة الرئيسية بس
│   ├── shared/     ← أقسام تتكرر في أكثر من صفحة (دعوة التدقيق المجاني)
│   ├── sectors/    ← تصميم صفحة القطاع
│   ├── work/       ← بطاقة المشروع، و«أول أعمالنا قريب»
│   ├── contact/    ← نموذج التواصل
│   └── seo/        ← بيانات لجوجل ما تظهرش للزائر
└── lib/            ← دوال مساعدة صغيرة (رابط التدقيق، SEO لكل صفحة ...)

docs/               ← الشرح: هذا الملف، دليل تعديل النصوص، دليل الهوية
wrangler.jsonc      ← إعداد Cloudflare: يقوله ينشر مجلد out/
CLAUDE.md           ← المواصفات الكاملة للموقع وطريقة الشغل
```

## كيف تنبني صفحة (مثال: /packages)

1. `src/app/packages/page.tsx` هو الصفحة.
2. ياخذ النصوص من `src/content/pages.ts` (تحت `packages`).
3. وياخذ الأسعار من `src/data/packages.ts`.
4. ويركّبهم بقطع من `src/components/ui/` زي `PageHero` و`Button`.
5. وفي الآخر يحط `FreeAuditInvite` من `src/components/shared/`.

نفس الشي لكل صفحة: **صفحة ← نصوص + بيانات ← قطع تصميم**.

## الألوان والتصميم

- كل الألوان في `src/app/globals.css` تحت `:root`. ما فيش لون مكتوب داخل أي component.
- في الكود تلقي أسماء Tailwind زي `bg-accent` و`text-ink` و`text-sub` و`border-line`. هذول مربوطين بالألوان في `globals.css`:

| اسم Tailwind | المتغير | الاستعمال |
|---|---|---|
| `accent` | `--accent` | الإندكو: أزرار، لوقو، تفاصيل صغيرة |
| `ink` | `--text` | كل النصوص والعناوين |
| `sub` | `--sub` | نصوص ثانوية |
| `bg` | `--bg` | خلفية الصفحة |
| `card` | `--card` | خلفية البطاقات |
| `line` | `--border` | الإطارات والفواصل |

- زوايا الانحناء أربعة بس: `rounded-sm` (8)، `rounded-md` (12)، `rounded-lg` (20)، `rounded-xl` (28).

## كيف تزيدي صفحة جديدة

1. أنشئي مجلد في `src/app/` باسم الرابط، وداخله `page.tsx`. انسخي صفحة بسيطة زي `src/app/about/page.tsx` وعدّلي عليها.
2. حطي نصوصها في `src/content/pages.ts`.
3. زيديها في القائمة: `navItems` في `src/config/site.ts`.
4. زيديها في `src/app/sitemap.ts` باش جوجل يلقاها.

## الأوامر

```bash
npm install          # أول مرة بس
npm run dev          # تشغيل محلي على http://localhost:3000، يتحدث مع كل حفظ
npm run build        # بناء الموقع في out/ (نفس اللي يديره Cloudflare)
npm run lint         # فحص أخطاء الكود
npm run typecheck    # فحص أنواع TypeScript
```

## النشر

1. التعديل يندمج في `main`، يا من GitHub مباشرة يا عن طريق Pull Request.
2. Cloudflare يشغّل `npm run build` وبعدها `npx wrangler deploy`.
3. بعد دقيقة أو دقيقتين يطلع على `hybara.net.ly`.

لو البناء فشل: Cloudflare ← Workers & Pages ← `haybara` ← Deployments، وافتحي البناء الأحمر وشوفي آخر السطور.
