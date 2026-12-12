<div dir="rtl" align="right">

<p align="center"><img src="assets/brand/product.svg" alt="Aperture" width="64" height="64"></p>

# Aperture

[English](README.md) | **العربية**

[![CI](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml)
[![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82)](https://nuxt.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-ECEAE4)](./LICENSE)

Aperture فهرس مُصيَّر على الخادم وموجَّه للوحة المفاتيح لكتالوج هندسي منتقى.
يعيش البحث ومرشّحات التخصّص والحالة وترتيب العرض في الرابط، فكل عرض رابط
حقيقي يبقى بعد إعادة التحميل وبعد الرجوع والتقدّم في المتصفح.

المشروع عرض مستقل لهذا النمط، وليس موقع Sifr التعريفي. لا يحتوي نظام إدارة
محتوى ولا قاعدة بيانات ولا بيانات حية عن المشاريع المدرجة.

يتطلب Node 22 أو أحدث وBun 1.4. مبني بـ Nuxt 4.

## ما الذي يوضّحه

**الرابط هو الحالة.** أربعة مفاتيح تصف الفهرس كاملًا: `q` و`discipline`
و`status` و`sort`. تُحلَّل القيم وتُحدَّد بحدود وتُقنَّن قبل الاستخدام. تُهمَل
المفاتيح المجهولة وقيم المرشّحات غير الصالحة، وتُحذف القيم الافتراضية من
الرابط، ويبقى المسار `/` هو الفهرس غير المرشَّح. لذلك يكون العرض المرشَّح
رابطًا عميقًا قابلًا للمشاركة والحفظ.

**التصيير على الخادم.** يُعيد `/` و`/projects/[slug]` النتيجة المرشَّحة في أول
استجابة HTML. يُقرأ الرابط نفسه مرة أخرى بعد الترطيب، فيصف الخادم والعميل
العرض ذاته. ولا يعيد العميل جلب الكتالوج عند التحميل الأول.

**التنقّل بلوحة المفاتيح.** رابط التجاوز هو أول محطة في ترتيب Tab. ومفتاح `/`
ينقل التركيز إلى حقل البحث. المرشّحات مربّعات اختيار أصلية، والترتيب قائمة
اختيار أصلية، وكل مدخل رابط واحد بحلقة تركيز مرئية. بعد تنقّل من العميل ينتقل
التركيز إلى `h1` الجديد، وتعلن منطقة حيّة عنوان الصفحة.

**بيانات مُتحقَّق منها.** الكتالوج مستند JSON واحد. يفحص المخطّط المستند عند
الاستيراد ويرفض المعرّفات المكرّرة والتخصّصات المجهولة والتواريخ غير الصالحة
وأرقام الصفائح الخارجة عن النطاق. تُحسب عدّادات المرشّحات والإجمالي من مجموعة
البيانات، ولا تُكتب في النصوص.

**فحوص مفروضة.** يعمل الفحص (lint) وفحص الأنواع والاختبارات الوحدوية وبناء
الإنتاج وPlaywright مع axe وميزانية أداء مخبرية في CI. وتفشل الأوامر عند
تراجع أي من هذه الخصائص.

## البدء السريع

هذه الأوامر هي المستخدمة في التحقق أدناه:

```sh
bun install --frozen-lockfile
bun run build
PORT=3300 HOST=127.0.0.1 node .output/server/index.mjs
```

يستمع الخادم على `http://127.0.0.1:3300`. وللتطوير يشغّل `bun run dev` نسخة
Nuxt على المنفذ 3000.

أوامر التحقق:

```sh
bun run lint
bun run typecheck
bun run test
bun run build
bun run test:e2e
bun run perf
```

## الاستجابة المُصيَّرة

أعاد خادم الإنتاج الرمز 200 وحجم 53,134 بايت للمسار `/` إلى `curl`، من دون
تشغيل أي JavaScript. تحتوي الاستجابة العنوان والعدّاد وصفوف الكتالوج كلها.
هذا مقتطف HTML مع إضافة فواصل أسطر للقراءة:

```html
<h2 id="results-heading" class="results__count"><strong>27 entries</strong><!----></h2>
<p id="results-live" class="sr-only" role="status" aria-live="polite" aria-atomic="true">27 entries<!----></p>
<p class="results__hint" aria-hidden="true">Ordered by recent cycle</p>
</div>
<ol class="entry-list" aria-label="Catalogue entries"><!--[-->
  <li class="entry">
    <span class="entry__ref" aria-hidden="true">NEG-025</span>
    <div class="entry__body">
      <h2 id="entry-name-aegis" class="entry__name">Aegis</h2>
      <p class="entry__role">Authentication API</p>
      <p class="entry__summary">An authentication service with explicit session lifetimes, typed queries and revocable credentials.</p>
    </div>
    <div class="entry__side">
      <span class="status" data-status="active">Active</span>
      <div class="tags" aria-hidden="true"><!--[--><span class="tag">Go</span><span class="tag">PostgreSQL</span><!--]--></div>
      <span class="entry__year">2026</span>
    </div>
    <a href="/projects/aegis" data-entry="aegis" aria-label="Aegis · Authentication API" class="entry__link"><span class="sr-only">Open the Aegis catalogue entry</span></a>
  </li>
```

والرابط المرشَّح يُصيَّر على الخادم أيضًا:

```sh
curl -s 'http://127.0.0.1:3300/?q=flac'
```

مقتطف نصي مختصر من تلك الاستجابة، بعد حذف السكربتات والأنماط والنص المتكرر في
المنطقة الحيّة:

```text
Aperture · Sifr engineering catalogue
Sifr workshop · engineering catalogue
Aperture
A working index of 27 projects: native systems, interfaces, infrastructure and research.
Entries 27
Updated 28 Nov 2026
Rendering Server-side
State In the URL
Search entries
Clear all
1 of 27 entries matching “flac”
NEG-004
Nocturne
Offline music player
An offline player with bit-exact FLAC decoding, LRC lyrics and crossfade, built for local libraries.
Active Zig FLAC 2025
```

تحتوي الاستجابة على مدخل واحد ولا تحتوي غيره. طبّق الخادم المرشّح من الرابط،
لا JavaScript في العميل.

## الكتالوج

`server/data/projects.json` هو المصدر الوحيد لمحتوى الكتالوج. لكل مدخل معرّف
ونوع واسم ومرجع ودور وسنة وحالة وتخصّصات وحزمة وملخّص ووصف وحقائق وملاحظة ورقم
صفيحة. يتحقق `shared/utils/catalogue.ts` من المستند، ويحلّله
`server/utils/dataset.ts` مرة واحدة لكل عملية خادم، ويعرضه
`/api/projects` و`/api/projects/[slug]` للصفحات.

تقرأ الصفحة الرئيسية وعدّاد النتائج وحالة الفراغ الإجمالي من مجموعة البيانات
المحلَّلة، وتُحسب عدّادات المرشّحات من القائمة نفسها. لا ملف README ولا ملف
وصف ولا مكوّن يكتب عدد المدخلات يدويًا.

تحرير الكتالوج يتطلب إعادة بناء لأن ملف JSON يُضمَّن في حزمة الخادم. المخطّط
الكامل ومسار التصيير في [docs/ar/architecture.md](docs/ar/architecture.md)
([النسخة الإنجليزية](docs/architecture.md)).

## التحقق

نُفِّذ في 2 ديسمبر 2026 على الجهاز المذكور تحت الأداء.

| الأمر | النتيجة |
| --- | --- |
| `bun run lint` | نجاح، 0 مشكلات |
| `bun run typecheck` | نجاح (`nuxt typecheck`، صارم مع `noUncheckedIndexedAccess`) |
| `bun run test` | 48 نجاحًا في ملفين (`catalogue` 21، `contrast` 27) |
| `bun run build` | نجاح؛ العميل 258.74 kB (93.99 kB gzip)، الخادم 131.50 kB |
| `bun run test:e2e` | 72 نجاحًا في 10.4 ثانية |
| `bun run perf` | نجاح؛ وسيط LCP 68 ms (64-84)، وسيط CLS 0 |
| `PERF_CPU_THROTTLE=4 bun run perf` | نجاح؛ وسيط LCP 200 ms (188-204)، وسيط CLS 0 |

مجموع E2E هو 34 سيناريو على Chromium المكتبي عند 1280x900 وعلى ملف Pixel 7،
بالإضافة إلى 4 سيناريوهات تخطيط خاصة بالهاتف عند 390x844 و844x390. تغطّي ملفات
المواصفات الستة الفهرس ومسار التفاصيل ومسار 404 وإمكانية الوصول ولوحة المفاتيح
والحركة المخفّفة وتخطيط الهاتف. ويعمل Axe بمجموعات `wcag2a` و`wcag2aa`
و`wcag21a` و`wcag21aa`.

فحوص على خادم الإنتاج:

- أعاد `curl` الكتالوج في أول استجابة للمسار `/` وللمسار `/?q=flac`، من دون
  JavaScript في العميل.
- ترتيب Tab من مستند جديد: رابط التجاوز، ثم شعار الموقع، ثم Index، ثم Method،
  ثم حقل البحث، ثم زر Search، ثم خمسة مربّعات تخصّص، ثم ثلاثة مربّعات حالة، ثم
  قائمة الترتيب، ثم روابط المدخلات.
- أعاد الرابط `/?q=storage&discipline=data&sort=name` نص البحث ومربّع Data
  وترتيب Name وصفّين قبل إعادة التحميل وبعدها.

وتغطّي مجموعة اختبارات لوحة المفاتيح أيضًا اختصار `/` وEnter لفتح مدخل
وShift+Tab للوصول إلى رابط الرجوع ونقل التركيز إلى `h1` الجديد ورابط التجاوز
وحلقة التركيز.

## الأداء

قياسات من `scripts/perf-budget.mjs` على جهاز Linux واحد. وهي أرقام مخبرية لا
بيانات ميدانية.

- **العتاد:** AMD Ryzen 7 7435HS، 16 خيطًا، 15.4 GiB RAM، Linux x86_64.
- **الحمل:** بناء الإنتاج (`.output/server/index.mjs`) على loopback؛ والمسار `/`
  في Chromium بلا واجهة عند 1280x900؛ مع تسخين واحد مُهمَل وخمس عيّنات مقيسة في
  سياق جديد لكل عيّنة.
- **الطريقة:** LCP من مدخلات `largest-contentful-paint` المُخزَّنة والمرصودة قبل
  التنقّل؛ وCLS من مدخلات `layout-shift` التي `hadRecentInput === false`؛ مع
  استقرار 1.5 ثانية بعد `load`. تشغيل بلا خنق وتشغيل بخنق معالج Chrome DevTools
  عند 4x. والشبكة غير مخنوقة في أي من التشغيلين.

| التشغيل | وسيط LCP (الأدنى-الأقصى) | وسيط CLS (الأقصى) | وسيط FCP | وسيط TTFB |
| --- | --- | --- | --- | --- |
| بلا خنق | 68 ms (64-84) | 0 (0) | 68 ms | 8.5 ms |
| معالج 4x | 200 ms (188-204) | 0 (0) | 200 ms | 9.7 ms |

عنصر LCP في التشغيلين هو `h1` الصفحة. وتُفرض الميزانية على وسيط خمس عيّنات:
`LCP > 2500 ms` أو `CLS > 0.1` يُفشل السكربت وCI.

هذه أرقام مخبرية على جهاز واحد. لا يوجد RUM ميداني ولا مقارنة CrUX ولا درجة
Lighthouse ولا قياس INP ولا ملف تعريف شبكة مخنوق. وChromium بلا واجهة ليس
هاتفًا حقيقيًا؛ فملف Pixel 7 يحاكي منفذ عرض وسلسلة وكيل مستخدم، لا عتادًا.
والخطوط مستضافة ذاتيًا، لذا تعتمد النتيجة على القرص المحلي وزمن loopback لا على
CDN.

## ما ليس عليه

- ليس موقع Sifr التعريفي. يكرّر دور موقع SIFR ويوجد عرضًا لحالة الرابط
  والتصيير على الخادم والتنقّل بلوحة المفاتيح.
- ليس نظام إدارة محتوى. لا واجهة تأليف ولا قاعدة بيانات ولا API مصدر ولا مسار
  مزامنة.
- لا يتتبّع المشاريع المدرجة ولا يعرض حالتها الحية. المدخلات بيانات وصفية
  منتقاة.
- غير منشور. لا مضيف عام ولا نطاق ولا خط إصدار مُهيَّأ.
- ليس محرّك بحث عامًا. البحث مطابقة حرفية غير حسّاسة لحالة الأحرف، بلا تجذيع
  ولا ترتيب صلة ولا تسامح مع الأخطاء المطبعية.
- الصفائح المُولَّدة دراسات SVG حتمية، وليست تصويرًا للمشاريع.

الحدود الكاملة في [docs/ar/limits.md](docs/ar/limits.md)
([النسخة الإنجليزية](docs/limits.md)).

## المعمارية

```text
app/
  pages/index.vue              الفهرس: جلب SSR، والمرشّحات، والنتائج
  pages/projects/[slug].vue    التفاصيل: الحقائق، والصفيحة، والمُتصفِّح، وJSON-LD
  pages/method.vue             المنهجية والنطاق
  components/                  الترويسة، والتذييل، وعناصر التحكّم، والصف، والصفيحة
  composables/                 عميل API، وربط حالة الرابط
  plugins/focus.client.ts      التركيز بعد التنقّل ومؤشّر الترطيب
  assets/css/main.css          استيراد الرموز، والتخطيط، وقواعد التجاوب
server/
  api/projects*.get.ts         نقاط JSON المستخدمة في SSR والعميل
  data/projects.json           الكتالوج، والنسخة الوحيدة منه
  utils/dataset.ts             نسخة وحيدة مُتحقَّق منها
shared/
  types/project.ts             أنواع النطاق والافتراضيات
  utils/catalogue.ts           تحليل/بناء الاستعلام، والترشيح، والترتيب، والمرشّحات، والتحقق
  design-tokens.css            لوحة v6، وخطا Tektur/Fira Code، والتباعد، والحركة
tests/
  unit/                        منطق الكتالوج وحسابات تباين WCAG
  e2e/                         الفهرس، والتفاصيل، وa11y، ولوحة المفاتيح، والحركة المخفّفة، والهاتف
scripts/
  perf-budget.mjs              خادم الإنتاج وميزانية LCP/CLS في Chromium
  ensure-build.mjs             البناء عند الطلب لـ Playwright
docs/
  architecture.md              التوجيه، وحالة الرابط، ومسار التصيير، وإمكانية الوصول
  limits.md                    حدود البيانات والتحقق والنطاق
  ar/
    architecture.md            النسخة العربية: التوجيه، وحالة الرابط، ومسار التصيير، وإمكانية الوصول
    limits.md                  النسخة العربية: حدود البيانات والتحقق والنطاق
```

<p align="center"><picture><source media="(prefers-color-scheme: light)" srcset="assets/brand/lockup-horizontal-light.svg"><img src="assets/brand/lockup-horizontal-dark.svg" alt="Sifr" width="240"></picture><br><sub><a href="https://sifr.is-a.dev/p/aperture/">Aperture</a> · part of <a href="https://sifr.is-a.dev">Sifr</a> · <a href="assets/brand/README.md">Brand assets</a></sub></p>

## الترخيص

MIT. راجع [LICENSE](./LICENSE). حقوق النشر 2026 Mohamed Salahy.

[النسخة الإنجليزية](README.md)

</div>
