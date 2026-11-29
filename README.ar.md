<div dir="rtl" align="right">

# Aperture

**فهرس مُصيَّر على الخادم، يعطي الأولوية للوحة المفاتيح، لكتالوج Negative الهندسي — 27 مدخلًا منسَّقًا، وبحث ومرشّحات قابلة للعنونة عبر URL، وصفحات تفاصيل ذات روابط عميقة.**

<img src="assets/negative-mark.svg" alt="Negative" width="64" height="64">

[English](README.md) | **العربية**

[![CI](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml)
[![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82)](https://nuxt.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-ECEAE4)](./LICENSE)

## ما هو

Aperture تطبيق Nuxt 4 فوق كتالوج JSON محلي ومُتحقَّق منه. تُصيَّر الصفحة
الرئيسية ومسارات التفاصيل على الخادم؛ ويعيش البحث ومرشّحات التخصّص والحالة وترتيب
العرض في الـ URL، فالفهرس المُرَشَّح رابط عميق حقيقي يصمد أمام إعادة التحميل
والترطيب (hydration) وزرَّي الرجوع والتقدّم في المتصفح. والواجهة فهرس تحريري
بلونَي الأوبسيديان والفضة (`#050506`، `#ECEAE4`، ولون تمييز واحد متحفّظ) مبني من
صفوف وخطوط طباعية لا من شبكة بطاقات، بلا صور جاهزة وبلا حركة زخرفية.

Aperture واجهة أمامية لبيانات وصفية منسَّقة. وهو ليس متتبّع مشاريع، ولا يُبلّغ عن
قياسات حيّة للمشاريع التي يسردها.

## القدرات الحالية

- **التصيير على الخادم.** `/` و`/projects/[slug]` يُعيدان المحتوى المُرَشَّح في
  أول استجابة HTML. الإثبات: `tests/e2e/home.spec.ts` — *"a deep link renders the
  filtered result in the first HTML response"*؛ `tests/e2e/detail.spec.ts` —
  *"server-renders a deep link with structured content"*.
- **مجموعة بيانات محلية مُتحقَّق منها.** يُفحص `server/data/projects.json` عند
  الاستيراد (معرّفات فريدة، وتخصّصات وحالات معروفة، ونطاق الصفائح، والتواريخ).
  ومجموعة بيانات مشوّهة تفشل بدل أن تُشحن فهرسًا فارغًا. الإثبات:
  `shared/utils/catalogue.ts` (`parseCatalogueDataset`)،
  `tests/unit/catalogue.spec.ts`.
- **بحث ومرشّحات بحالة في الـ URL.** تُحلَّل `q` و`discipline` و`status` و`sort`
  وتُقنَّن وتُحدَّد بحدود؛ وتُهمَل القيم المجهولة، ونقرة المرشّح أثناء مهلة
  (debounce) البحث تحتفظ بالنص المكتوب. الإثبات:
  `app/composables/useCatalogueQueryState.ts`، `shared/utils/catalogue.ts`،
  33 اختبارًا وحدويًا، و`home.spec.ts` — *"a facet click during the search
  debounce keeps the typed query"*.
- **روابط عميقة، ورجوع/تقدّم، وترتيب.** تغييرات المرشّحات تدفع تاريخًا، والكتابة
  تستبدل المدخل الحالي، والرجوع/التقدّم يستعيدان عناصر التحكّم وقائمة النتائج.
  الإثبات: `tests/e2e/home.spec.ts` — *"browser back and forward restore the
  filter state"*، *"sorting rewrites the URL and reorders the list"*.
- **صفحات التفاصيل.** لكل مدخل من الـ 27 مسار ثابت `/projects/<slug>` مع ورقة
  حقائق، وصفيحة مُولَّدة، ومُتصفِّح للمدخلين المجاورين، وJSON-LD، ورابط رجوع يحافظ
  على مجموعة المرشّحات الأصلية. الإثبات: `app/pages/projects/[slug].vue`،
  `server/api/projects/[slug].get.ts`، `tests/e2e/detail.spec.ts`.
- **إمكانية الوصول.** معالم، و`h1` واحد لكل صفحة، ورابط تجاوز، وحلقات تركيز
  مرئية، وبحث ومرشّحات وترتيب معنونة، وعدّاد نتائج حيّ، ونقل التركيز إلى `h1`
  الجديد بعد التنقّل من العميل، ومعالجة `prefers-reduced-motion`. يعمل Axe على
  `/` و`/method` و`/projects/phantom` وصفحة 404 بمجموعتي قواعد WCAG 2.0/2.1
  A+AA؛ واختبار باللوحة فقط يقود البحث والترشيح وفتح مدخل والعودة. ومواصفة مخصّصة
  للحركة المخفّفة تُحاكي التفضيل قبل أول تنقّل وتؤكّد أن مدة الانتقال والحركة
  المحسوبة لكل عنصر لا تزيد على 0.001 ثانية، وأن `scroll-behavior` هي `auto`، وأن
  رابط التجاوز والتنقّل من العميل ما زالا يعملان. الإثبات:
  `tests/e2e/accessibility.spec.ts`، `tests/e2e/keyboard.spec.ts`،
  `tests/e2e/reduced-motion.spec.ts`، `tests/unit/contrast.spec.ts`.
- **تخطيط متجاوب.** تنطوي صفوف الفهرس إلى عمود واحد، وتمتلئ عناصر الترشيح
  بالعرض الكامل، وتتكدّس ورقة حقائق التفاصيل والمُتصفِّح عند عرض الهاتف. مختبر
  عند 1280×900 و390×844 و844×390 وملف Pixel 7؛ فحص تكبير 200% يؤكّد عدم وجود
  تمرير أفقي، ومواصفة الهاتف تؤكّد أن كل هدف تفاعلي مرئي لا يقلّ عن 24×24 بكسل
  CSS (WCAG 2.2 SC 2.5.8). الإثبات: `tests/e2e/mobile.spec.ts`،
  `tests/e2e/accessibility.spec.ts` — *"zoom to 200% keeps the page usable
  without horizontal scrolling"*.
- **معالجة 404.** المعرّفات والمسارات المجهولة تُعيد HTTP 404 مع صفحة خطأ تبقى
  داخل تخطيط الموقع، عند عرض المكتب والهاتف. الإثبات: `tests/e2e/detail.spec.ts`
  — مجموعة *"not found"*؛ `tests/e2e/mobile.spec.ts` — *"detail stacks the fact
  sheet and pager, and 404 stays in the viewport"*.
- **ميزانية أداء مخبرية مفروضة.** يقيس `bun run perf` قيمَي LCP وCLS على بناء
  الإنتاج ويخرج برمز غير صفري فوق 2500 ms / 0.1. الإثبات:
  `scripts/perf-budget.mjs`، `perf/latest.json` (يُولَّد وقت التشغيل).
- **CI.** التثبيت، والفحص (lint)، وفحص الأنواع، والاختبارات الوحدوية، والبناء،
  وPlaywright E2E مع axe، وميزانية الأداء تعمل على GitHub Actions. الإثبات:
  `.github/workflows/ci.yml`.

## البدء السريع

يتطلّب Node ≥ 22 وBun 1.4.

```sh
bun install
bun run dev            # http://localhost:3000
bun run build          # production SSR build in .output/
bun run preview        # serve the production build
```

أوامر التحقق:

```sh
bun run lint
bun run typecheck
bun run test                 # Vitest unit tests
bun run build
bun run test:e2e             # Playwright + axe, builds first if needed
bun run perf                 # lab LCP/CLS budget
bun run verify               # lint, typecheck, unit, build, perf, e2e
```

## التحقق

مرصود في 2026-11-29 على الجهاز الموصوف تحت [الأداء](#performance)، بـ Node
26.13.1 / Bun 1.4.4:

| الأمر | النتيجة |
| --- | --- |
| `bun run lint` | نجاح، 0 مشكلات |
| `bun run typecheck` | نجاح (`nuxt typecheck`، صارم مع `noUncheckedIndexedAccess`) |
| `bun run test` | **33 نجاحًا** في ملفين (`catalogue.spec.ts` 21، `contrast.spec.ts` 12) |
| `bun run build` | نجاح؛ العميل 259.08 kB (94.07 kB gzip)، الخادم 131.56 kB |
| `bun run test:e2e` | **70 نجاحًا** — 33 سيناريو على Chromium المكتبي 1280×900 ومحاكاة Pixel 7 معًا، بالإضافة إلى 4 سيناريوهات تخطيط خاصة بالهاتف (390×844، 844×390) |
| `bun run perf` | **نجاح** — وسيط LCP **48 ms** (48–64)، وسيط CLS **0** |
| `PERF_CPU_THROTTLE=4 bun run perf` | **نجاح** — وسيط LCP **132 ms** (132–136)، وسيط CLS **0** |

تغطّي مجموعة E2E ستة ملفات مواصفات: `home` و`detail` و`accessibility` و`keyboard`
و`reduced-motion` و`mobile`. ويعمل Axe بمجموعات `wcag2a` و`wcag2aa` و`wcag21a`
و`wcag21aa`.

<a id="performance"></a>
## الأداء

قياسات حقيقية من `scripts/perf-budget.mjs`، ليست تقديرات ولا بيانات ميدانية.

- **العتاد:** AMD Ryzen 7 7435HS، 16 خيطًا، 15.4 GiB RAM، Linux x86_64.
- **الحمل:** بناء الإنتاج (`.output/server/index.mjs`) يُخدَم على loopback؛
  وتُحمَّل `/` في Chromium بلا واجهة عند 1280×900؛ مع تسخين واحد مُهمَل وخمس
  عيّنات مقيسة في سياق متصفح جديد لكل منها.
- **الطريقة:** LCP من مدخلات `largest-contentful-paint` المُخزَّنة والمرصودة قبل
  التنقّل؛ وCLS من مدخلات `layout-shift` التي `hadRecentInput === false`؛ مع
  استقرار 1.5 ثانية بعد `load`. تشغيل واحد بلا خنق، وتشغيل واحد بخنق معالج
  Chrome DevTools عند 4×. والشبكة غير مخنوقة في أي من التشغيلين.
- **النتائج:**

| التشغيل | وسيط LCP (الأدنى–الأقصى) | وسيط CLS (الأقصى) | وسيط FCP | وسيط TTFB |
| --- | --- | --- | --- | --- |
| بلا خنق | **48 ms** (48–64) | **0** (0) | 48 ms | 7.7 ms |
| معالج 4× | **132 ms** (132–136) | **0** (0) | 132 ms | 7.9 ms |

عنصر LCP في التشغيلين هو `h1` الصفحة. وتُفرض الميزانية على وسيط خمس عيّنات:
`LCP > 2500 ms` أو `CLS > 0.1` يُفشل السكربت وCI.

**القيود:** هذه أرقام مخبرية على جهاز واحد. لا يوجد RUM ميداني، ولا مقارنة CrUX،
ولا درجة Lighthouse، ولا ملف تعريف شبكة مخنوق. وChromium المكتبي بلا واجهة ليس
هاتفًا حقيقيًا؛ فمشروع Pixel 7 يُحاكي منفذ عرض وسلسلة وكيل مستخدم، لا عتادًا.
ولا تُقاس INP/TBT. والخطوط مستضافة ذاتيًا، لذا تعتمد النتائج على القرص المحلي
وزمن loopback لا على CDN.

## البنية

```text
app/
  pages/index.vue              الفهرس: جلب SSR، والمرشّحات، والنتائج
  pages/projects/[slug].vue    التفاصيل: الحقائق، والصفيحة، والمُتصفِّح، وJSON-LD
  pages/method.vue             ملاحظات المنهجية والنطاق
  components/                  الترويسة، والتذييل، وعناصر التحكّم، والصف، والصفيحة
  composables/                 عميل الـ API، وربط حالة الـ URL
  plugins/focus.client.ts      التركيز بعد التنقّل ومؤشّر الترطيب
  assets/css/main.css          استيراد الرموز، والتخطيط، وقواعد التجاوب
server/
  api/projects*.get.ts         نقاط JSON المستخدمة في SSR والعميل
  data/projects.json           مجموعة البيانات الوحيدة
  utils/dataset.ts             نسخة وحيدة مُتحقَّق منها
shared/
  types/project.ts             أنواع النطاق والافتراضيات
  utils/catalogue.ts           تحليل/بناء الاستعلام، والترشيح، والترتيب، والمرشّحات، والتحقق
  design-tokens.css            اللوحة، والطباعة، والتباعد، والحركة، والحركة المخفّفة
tests/
  unit/                        منطق الكتالوج + حسابات تباين WCAG
  e2e/                         Playwright: الفهرس، والتفاصيل، وa11y، ولوحة المفاتيح، والحركة المخفّفة، والهاتف
scripts/
  perf-budget.mjs              خادم الإنتاج + ميزانية LCP/CLS في Chromium
  ensure-build.mjs             البناء عند الطلب لخادم Playwright's webServer
```

البحث مطابقة حرفية غير حسّاسة لحالة الأحرف على الرموز عبر الاسم والمرجع والدور
والملخّص والوصف والحزمة والتخصّصات والحالة والسنة. وعدّادات المرشّحات سياقية: يُعدّ
كل مجموعة مع تطبيق المجموعات الأخرى.

## القيود

- **Angular غير مُنفَّذ.** يحتوي هذا المستودع تطبيقًا واحدًا. ولم تُهيَّأ نسخة
  إطار ثانٍ عمدًا، لأن شحن هيكل غير مُختبَر ادّعاء بلا دليل. وصفحة `method` تقول
  الشيء نفسه.
- مدخلات الكتالوج بيانات وصفية منسَّقة يدويًا؛ فلا يوجد API مصدر، ولا قاعدة
  بيانات، ولا CMS، ولا واجهة تأليف.
- تُصرَّف مجموعة البيانات داخل حزمة الخادم. وتحريرها يتطلّب إعادة بناء.
- E2E يشغّل Chromium فقط (المكتبي ومحاكاة Pixel 7)؛ وFirefox وWebKit ليسا في
  المصفوفة، ولم يُستخدم جهاز هاتف فعلي. ومواصفة الهاتف تُثبّت منفذ عرض 390×844
  (و844×390 أفقيًا) داخل المشروع المُحاكى؛ ولا تمرّن عتاد اللمس ولا iOS Safari ولا
  Android Chrome على جهاز حقيقي.
- يلتقط Axe إخفاقات WCAG الآلية فقط. ولم يُجرَ اختبار يدوي بقارئ الشاشة. ويُؤكَّد
  حجم الهدف (WCAG 2.2 SC 2.5.8) من الهندسة المحسوبة عند 390 بكسل، لا بتدقيق Axe.
- أرقام LCP/CLS المخبرية خاصة بالجهاز وإعداد loopback المذكورين أعلاه. وهي ليست
  بيانات ميدانية، ولا يقيس السكربت INP.
- غير منشور. يحتوي المستودع التطبيق وCI الخاص به؛ ولا استضافة عامة مُهيَّأة.
- الصفائح المُولَّدة دراسات SVG مشتقّة من بذرة حتمية، وليست تصويرًا للمشاريع.

## خطة العمل (غير مُنفَّذة)

لا شيء ممّا يلي موجود في هذا المستودع اليوم.

- تأليف المحتوى أو مسار مزامنة CMS.
- تغذية RSS/Atom وصفحات هبوط لكل تخصّص.
- RUM ميداني (beacon لـ web-vitals) ومقارنة مع CrUX.
- مشاريع E2E لـ Firefox/WebKit واختبار على أجهزة حقيقية.
- بناء إطار ثانٍ بمجموعة اختبارات خاصة به.

## الترخيص

MIT — راجع [LICENSE](./LICENSE). حقوق النشر 2026 Mohamed Salahi.

[النسخة الإنجليزية](README.md)

</div>
