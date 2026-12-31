# خريطة المشروع

ملف واحد نفهم منه المشروع كامل: وين كل حاجة، وكيف تمشي.

## الفكرة في سطرين

الموقع **Next.js** يتحول وقت البناء لملفات HTML ثابتة (مجلد `out/`)، بلا سيرفر ولا قاعدة بيانات.
**Cloudflare Workers** ياخذ المجلد هذا ويعرضه على `hybara.net.ly`. كل ما يندمج شي في `main`، يتعاود البناء والنشر وحده.

## اللغتين

- **العربي** على الروابط العادية: `/services/`
- **الإنجليزي** نفس الرابط تحت `/en`: `/en/services/`
- زر اللغة فوق في الهيدر (`LanguageSwitch.tsx`) يودّي لنفس الصفحة باللغة الثانية.

كل صفحة عندها **قالب واحد** في `src/page-templates/` ياخذ اللغة (`lang="ar"` أو `lang="en"`)، وملفين صغار في `src/app/` (واحد لكل لغة) يقولوا للقالب أي لغة.

## المجلدات

```
src/
├── app/                ← الروابط. كل مجلد = رابط
│   ├── (ar)/           ← صفحات العربي. القوسين يعني المجلد ما يدخلش في الرابط: (ar)/services = /services
│   │   ├── layout.tsx  ← <html lang="ar" dir="rtl">
│   │   └── services/page.tsx ... (كل ملف 3 أسطر: يختار القالب واللغة)
│   ├── en/             ← صفحات الإنجليزي: en/services = /en/services
│   │   ├── layout.tsx  ← <html lang="en" dir="ltr">
│   │   └── services/page.tsx ...
│   ├── global-not-found.tsx ← صفحة 404 (فيها اللغتين)
│   ├── globals.css     ← الألوان والخطوط والزوايا
│   ├── fonts.ts, sitemap.ts, robots.ts, صور الأيقونة والمعاينة
├── page-templates/     ← شكل كل صفحة (مرة وحدة للغتين): HomePage, ServicesPage, ...
├── content/            ← كل النصوص
│   ├── ar/             ← العربي
│   ├── en/             ← الإنجليزي (نفس الملفات ونفس الشكل)
│   └── index.ts        ← getContent(lang): يرجّع نصوص اللغة المطلوبة
├── data/               ← حاجات ما تتترجمش: الأسعار (prices.ts)، الأيقونات (icons.ts)
├── config/site.ts      ← واتساب، الهاتف، الإيميل، السوشيال، الدومين، روابط القائمة
├── components/         ← قطع التصميم
│   ├── ui/             ← قطع صغيرة تتكرر: Button, Card, Logo, Section ...
│   ├── layout/         ← SiteShell (الهيكل)، الهيدر، الفوتر، القائمة، زر اللغة، زر الوضع الداكن
│   ├── home/           ← أقسام الصفحة الرئيسية
│   ├── shared/         ← أقسام تتكرر في أكثر من صفحة (دعوة التدقيق المجاني)
│   ├── work/           ← بطاقة المشروع، و«أول أعمالنا قريب»
│   ├── contact/        ← نموذج التواصل
│   └── seo/            ← بيانات لجوجل ما تظهرش للزائر
└── lib/                ← دوال مساعدة: i18n.ts (اللغات والروابط)، page-seo.ts، audit-link.ts ...

public/characters/      ← صور هيبارا PNG شفافة (تطلع من docs/character/cut-sheet.py)
docs/                   ← الشرح: هذا الملف، دليل تعديل النصوص، دليل الهوية، وورقة الشخصية (character/: الورقة الأصلية، وسكربت cut-sheet.py اللي يبدل المساكة ويقص الصور)
wrangler.jsonc          ← إعداد Cloudflare: يقوله ينشر مجلد out/
babline/, tazdani/      ← مواقع بروحها من نفس الـrepo، كل واحد Worker بروحه (Root directory = الفولدر)
kroutline/              ← كروتلاين: دعوات زفاف يديرها الزبون بروحه ويدفع رصيد. Worker بروحه (Root directory = kroutline)
daqqa/                  ← دقّة: تمرين في الحوش على إيقاع الأغنية، PWA يخدم بلا نت. ملفات ثابتة بس (Deploy command في daqqa/README.md)
                           الأربعة عيلة وحدة: نفس قواعد الأيقونة ونفس توقيع HYBARA تحت (docs/APP-FAMILY.md)
invites/                ← دعوات مناسبات للعملاء، كل دعوة فولدر بروحها (invites/shaimaa-ahmed/). برا موقع HYBARA
promo-video/            ← فيديو إعلان HYBARA «المحادثة» (موشن 9:16). index.html هو الفيديو، render.mjs + mix.py يطلّعوه MP4
tests/                  ← اختبارات تمر على المشروع كامل (قواعد الهوية، الأسرار، الفولدرات المنشورة) وعلى الـ Workers (tests/workers/)
.github/workflows/ci.yml ← GitHub Actions: lint، typecheck، test، build، وتجميع كل Worker، مع كل PR
vitest.config.ts        ← إعداد الاختبارات
CLAUDE.md               ← المواصفات الكاملة للموقع وطريقة الشغل
```

## كيف تنبني صفحة (مثال: /en/packages)

1. `src/app/en/packages/page.tsx` يقول: القالب `PackagesPage` واللغة `en`.
2. `src/page-templates/PackagesPage.tsx` ياخذ النصوص بـ`getContent("en")` من `src/content/en/packages.ts` و`pages.ts`.
3. وياخذ الأرقام من `src/data/prices.ts` (نفس الأرقام للعربي).
4. ويركّبهم بقطع من `src/components/`.

نفس الشي لكل صفحة: **رابط ← قالب + لغة ← نصوص اللغة + قطع تصميم**.

## الرئيسية

ست أقسام، كل قسم يقول حاجة وحدة (القالب في `src/page-templates/HomePage.tsx`):

1. `Hero`: عنوان كبير، جملة، زرين. على الشاشات الكبيرة العلامة كبيرة في الجنب، والخط اللي بين الدايرتين يتمد لما الصفحة تفتح (`hero-link` في `globals.css`).
2. `ServiceOrder`: الخدمات بالترتيب (أول حاجة، بعدها، لما تكبر). الترتيب نفسه في `home.order` داخل `content/{ar,en}/home.ts`.
3. `SectorsAndPrices`: روابط القطاعات، وأرخص باقة بخط كبير (الرقم يجي من `src/data/prices.ts`).
4. `OrdersBeforeAfter`: «الطلبات، قبل وبعد». رسايل مخلطة جنب طلب مرتب، وبينهم خط الشعار يتمد مع النزول (`connect-line` في `globals.css`). مبني بالكود ومكتوب عليه «مثال». النص في `home.beforeAfter`.
5. `OwnerNote`: جملتي، سطر واحد كبير بعد الأسعار وفوقه HYBARA صغيرة. النص في `home.note`.
6. `FreeAuditInvite`: دعوة التدقيق المجاني.

قاعدة الشكل: ما فيش بطاقات بإطار، ولا خطوط فاصلة، ولا أيقونات في مربعات، ولا أرقام 01/02. الأقسام تتفرق بالمسافة وبلون الخلفية. الاستثناء الوحيد «قبل وبعد»: الإطارات فيه تمثل شاشة الرسايل والطلب نفسه، مش زينة.

## الاتجاه (يمين/يسار)

- الكود يستعمل خصائص منطقية: `ps-4` (بداية السطر)، `me-2` (نهاية السطر)، `text-start`... هذي تتقلب وحدها حسب `dir`.
- الأسهم: `ArrowLeft` مع `ltr:rotate-180`، يعني تشاور لليسار في العربي ولليمين في الإنجليزي.
- العناوين الإنجليزية بخط Sora (القاعدة في `globals.css` تحت `:root[lang="en"]`).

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

## أيقونات المشاريع في «الأعمال»

- المربعات اللي في «أول أعمالنا قريب» تاخذ أيقوناتها من `src/data/work-icons.ts`، والصور في `public/work-icons/` (160×160 تكفي).
- لو زدنا مشروع: نحطوا الصورة في الفولدر ونزيدوا سطر في الملف.
- المربعات 3 في الصف وصفّين على الأقل. علامة HYBARA تطلع بس لو آخر صف فيه مكان، والباقي مربعات فاضية، فالصفوف ديما كاملة.

## كيف نزيد صفحة جديدة

1. نعمل قالبها في `src/page-templates/` (ننسخ قالب بسيط زي `AboutPage.tsx`).
2. نحط نصوصها في `src/content/ar/pages.ts` **و** `src/content/en/pages.ts`.
3. نعمل ملفين للرابط: `src/app/(ar)/اسم-الصفحة/page.tsx` و `src/app/en/اسم-الصفحة/page.tsx` (ننسخ ملف صفحة موجودة ونبدّل اسم القالب).
4. لو نبيها في القائمة: نزيدها في `navItems` في `src/config/site.ts`، واسمها في `nav` داخل `site.ts` للغتين.
5. نزيدها في `src/app/sitemap.ts` باش جوجل يلقاها. لو نسيناها، `src/app/sitemap.test.ts` يطيح.

## الأوامر

```bash
npm install          # أول مرة بس
npm run dev          # تشغيل محلي على http://localhost:3000، يتحدث مع كل حفظ
npm run build        # بناء الموقع في out/ (نفس اللي يديره Cloudflare)
npm run lint         # فحص أخطاء الكود
npm run typecheck    # فحص أنواع TypeScript (يمسك نص ناقص في الإنجليزي)
npm test             # كل الاختبارات (vitest)
```

## الاختبارات

- **اختبارات الموقع** جنب ملفاتها في `src/` (`*.test.ts`): الأسعار والباقات، العربي والإنجليزي نفس الشكل، روابط اللغتين، SEO، والـ sitemap.
- **`tests/brand-rules.test.ts`**: قواعد CLAUDE.md من الكود نفسه: ما فيش hex في القطع، الشعار `x="15"` و`dir="ltr"`، سُمك الأيقونات 1.75، أربع زوايا بس، وlogical properties بدل left/right. لو تبدلت قاعدة في CLAUDE.md، نبدلوا الاختبار معاها.
- **`tests/app-family.test.ts`**: أيقونات بابلاين وتزداني وكروتلاين ودقّة على نفس القواعد (الزاوية، سمك الخط، النقطة بمقاس دايرة HYBARA)، ونسخها في `public/work-icons/` هي نفسها، وتوقيع HYBARA تحت بنفس الصيغة والـ CSS في الكل. القواعد في `docs/APP-FAMILY.md`.
- **`tests/workers/`**: كروتلاين وبابلاين وتزداني بـ KV وهمي في الذاكرة (`fake-env.ts`)، من غير Cloudflare. ما نحطوهاش داخل فولدرات المشاريع لأن بابلاين وتزداني ينشروا فولدرهم كامل.
- **`tests/no-secrets.test.ts`** و**`tests/published-folders.test.ts`**: ما فيش مفاتيح مكتوبة في الكود، و`.assetsignore` يخبي ملفاتنا على الزوار.
- نفس الفحوصات تمشي في GitHub Actions مع كل PR (`.github/workflows/ci.yml`).

## سكيلز التصميم (`.claude/skills/`)

- `impeccable` (من pbakaus/impeccable، رخصة Apache-2.0): فحص وتحسين الواجهة (التباين، المسافات، اللمس، النصوص).
- `taste-skill` (من Leonxlnx/taste-skill، رخصة MIT): نستعملوه بإعدادات منخفضة بس (`DESIGN_VARIANCE` و`MOTION_INTENSITY` من 3 وتحت)، لأن الهوية هادية ومرتبة.
- لو أي سكيل قالت حاجة تخالف `CLAUDE.md` (الألوان، الشعار، الزوايا، النبرة)، `CLAUDE.md` يغلب.
- الفولدر في تجاهل `eslint.config.mjs` لأنه ملفات خارجية.

## النشر

1. التعديل يندمج في `main`، يا من GitHub مباشرة يا عن طريق Pull Request.
2. Cloudflare يشغّل `npm run build` وبعدها `npx wrangler deploy`.
3. بعد دقيقة أو دقيقتين يطلع على `hybara.net.ly`.

لو البناء فشل: Cloudflare ← Workers & Pages ← `haybara` ← Deployments، ونفتح البناء الأحمر ونشوف آخر السطور.
