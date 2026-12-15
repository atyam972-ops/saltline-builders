# Saltline Builders — Cliff House

موقع استوديو بناء ساحلي (مشروع Concept للبورتفوليو): تجربة تمرير سينمائية، كتالوج مشاريع حي، صفحات مشاريع بنموذج 3D، ولوحة مبيعات ومحتوى تدير الموقع بالكامل.

- **الموقع اللايف:** https://saltline-cliff.vercel.app
- **المستودع:** https://github.com/atyam972-ops/saltline-builders
- **الاتجاه البصري:** حجر جيري `#F4EDE4`، حبر `#0E0E10`، نحاس `#C9A76B`، خط Inter Tight، وعلامة موجة واحدة.
- **التنفيذ:** 12–15 ديسمبر 2026
- **التصميم والتطوير:** Mahmoud Atya Kasem

> **ملاحظة:** Saltline Builders علامة تجريبية (Concept Brand) لاستوديو خيالي في مالطا. لا يوجد عميل حقيقي، وأرقام المبيعات والعنوان والهاتف والبريد في الموقع بيانات مؤقتة (Placeholders) ويمكن تغييرها من لوحة التحكم.

---

## المحتويات

1. [المميزات](#المميزات)
2. [التقنيات](#التقنيات)
3. [الصفحات والمسارات](#الصفحات-والمسارات)
4. [هيكل المشروع](#هيكل-المشروع)
5. [التشغيل المحلي](#التشغيل-المحلي)
6. [متغيرات البيئة](#متغيرات-البيئة)
7. [قاعدة البيانات](#قاعدة-البيانات)
8. [لوحة التحكم `/cms`](#لوحة-التحكم-cms)
9. [كيف تعمل الواجهة](#كيف-تعمل-الواجهة)
10. [البناء والنشر](#البناء-والنشر)
11. [الفحوصات](#الفحوصات)
12. [ملاحظات وقيود](#ملاحظات-وقيود)
13. [سجل التحديثات](#سجل-التحديثات)
14. [ملفات البورتفوليو](#ملفات-البورتفوليو)
15. [الترخيص والحقوق](#الترخيص-والحقوق)

---

## المميزات

- **فيلم بناء في الواجهة الرئيسية:** 250 إطارًا (25 fps) تُفكّ داخل المتصفح بـ WebCodecs، وتُحرَّك بموضع التمرير من أول ضربة على الصخر حتى التسليم.
- **معرض مشاريع أفقي مثبّت:** أربع بطاقات مشاريع تدور ثلاثي الأبعاد أثناء التمرير، مع أرقام أسعار تتحرك وعناوين بتأثير Scramble.
- **قسم العملية:** أربع مراحل (Design → Structure → Build → Handover) مع Panel صورة يتغير بـ Wipe وبطاقات ثابتة على الجانب.
- **كتالوج مشاريع حي:** الأسعار، الحالة (For sale / Reserved / Sold)، غرف النوم، المساحة، المميزات، والمعرض، كلها من قاعدة البيانات.
- **صفحة مشروع بنموذج 3D:** نموذج معماري صغير بـ Three.js / React Three Fiber يدور مع مؤشر الفأرة ويتوقف مع `prefers-reduced-motion`.
- **Fallback ذكي:** لو المتصفح لا يدعم WebGL، صفحة المشروع تعرض صورة البيت داخل مكان النموذج بدلًا من صفحة خطأ.
- **نموذج استفسارات:** يكتب مباشرة في قاعدة البيانات ويظهر في لوحة المبيعات.
- **لوحة مبيعات:** قيمة المخزون، المبيعات الموقعة، الـPipeline، نسبة التحويل، أحدث الاستفسارات، وأكبر الوحدات.
- **إدارة المشاريع والمخزون:** إضافة/تعديل/حذف مشروع، رفع صور (حتى 4 ميجا للصورة)، النشر أو الإخفاء، ترتيب المشاريع.
- **استوديو المحتوى:** تعديل كل عنوان وفقرة ورقم وسطر تذييل في كل صفحات الموقع، وحفظه في قاعدة البيانات.
- **قراءة المحتوى من قاعدة البيانات لحظيًا:** كل الصفحات العامة `force-dynamic`.
- **متجاوب:** تصميم للموبايل والديسكتوب، ودعم تقليل الحركة.

---

## التقنيات

| الطبقة | المستخدم |
| --- | --- |
| Framework | Next.js 16.4.1 (App Router) |
| UI | React 19.0.0 |
| Language | TypeScript 5.6.3 |
| Styling | Tailwind CSS 3.4.14 (لوحة التحكم) + CSS مخصص (الموقع العام) |
| 3D | Three.js 0.169 + @react-three/fiber 9.8.2 |
| Motion | Framer Motion 12.43 + CSS animations + Canvas 2D |
| Smooth scroll | Lenis 1.1.13 (من CDN، تُحمَّل في الصفحة الرئيسية فقط) |
| Hero film | WebCodecs `VideoDecoder` + mp4box.js 0.5.2 + Web Workers + OffscreenCanvas |
| Database | Turso (libSQL) عبر `@libsql/client`، مع SQLite محلي وCloudflare D1 |
| Fonts | Inter Tight عبر `next/font/google` |
| Hosting | Vercel (الإنتاج) |

> ملاحظة: GSAP موجودة في `package.json` لكن غير مستخدمة في الكود الحالي.

---

## الصفحات والمسارات

### الموقع العام

| المسار | الوصف |
| --- | --- |
| `/` | الصفحة الرئيسية: فيلم البناء، الأرقام، معرض المشاريع، مراحل العملية، الصورة الختامية، التذييل |
| `/projects` | كل المشاريع المنشورة من قاعدة البيانات |
| `/projects/[slug]` | صفحة مشروع: نموذج 3D، السعر، الحالة، الغرف، المساحة، القصة، الحقائق، المعرض، زر الاستفسار |
| `/about` | قصة الاستوديو، القيم، الفريق، الأرقام |
| `/contact` | نموذج الاستفسار + بيانات التواصل |

### لوحة المبيعات

| المسار | الوصف |
| --- | --- |
| `/cms` | نظرة عامة: المخزون، المبيعات، الـPipeline، التحويل، أحدث الاستفسارات، أكبر الوحدات |
| `/cms/projects` | إدارة المشاريع والمخزون: إضافة، تعديل، صور، نشر/إخفاء |
| `/cms/leads` | مسار الاستفسارات: جديد → تم التواصل → فوز / خسارة، مع ملاحظات وحذف |
| `/cms/cliff` | استوديو المحتوى: تعديل كل نصوص الموقع |

> **تنبيه:** لوحة `/cms` بدون تسجيل دخول. هي Demo وليست بوابة آمنة. لا تضع عليها بيانات حقيقية قبل إضافة حماية.

### API

| المسار | الطرق | الاستخدام |
| --- | --- | --- |
| `/api/cliff` | GET, PUT | قراءة وحفظ محتوى الموقع |
| `/api/projects` | GET, POST | قائمة المشاريع وإضافة مشروع |
| `/api/projects/[id]` | GET, PATCH, DELETE | مشروع واحد: قراءة، تعديل، حذف |
| `/api/leads` | GET, POST | قائمة الاستفسارات واستقبال استفسار جديد (نموذج التواصل) |
| `/api/leads/[id]` | PATCH, DELETE | تحديث مرحلة/ملاحظة استفسار أو حذفه |
| `/api/media` | POST | رفع صورة (Base64، أنواع PNG/JPEG/WebP/AVIF/GIF، أقل من 4 MB) |
| `/api/media/[id]` | GET | عرض الصورة المحفوظة |

---

## هيكل المشروع

```text
.
├── app/
│   ├── (saltline)/                 # الموقع العام (Layout خاص بالخط + CSS)
│   │   ├── layout.tsx              # تحميل Inter Tight وملف cliff.css
│   │   ├── page.tsx                # الصفحة الرئيسية
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   └── projects/
│   │       ├── page.tsx            # قائمة المشاريع
│   │       └── [slug]/page.tsx     # صفحة المشروع
│   ├── cms/                        # لوحة المبيعات
│   │   ├── layout.tsx
│   │   ├── page.tsx                # نظرة عامة
│   │   ├── projects/page.tsx
│   │   ├── leads/page.tsx
│   │   └── cliff/page.tsx
│   ├── api/                        # REST API Routes
│   │   ├── cliff/route.ts
│   │   ├── projects/route.ts
│   │   ├── projects/[id]/route.ts
│   │   ├── leads/route.ts
│   │   ├── leads/[id]/route.ts
│   │   ├── media/route.ts
│   │   └── media/[id]/route.ts
│   ├── cliff/cliff.css             # تنسيق الموقع العام (1834 سطر)
│   ├── globals.css                 # Tailwind + تنسيق اللوحة
│   ├── layout.tsx                  # Root layout
│   └── icon.svg                    # أيقونة الموقع
├── components/
│   ├── cliff/
│   │   ├── CliffExperience.tsx     # كل حركة الصفحة الرئيسية (Hero, Gallery, Process, Band, Lenis)
│   │   ├── build-frames.ts         # فك ترميز فيلم الـHero داخل Workers
│   │   ├── CliffEditor.tsx         # واجهة استوديو المحتوى
│   │   ├── ContactForm.tsx         # نموذج التواصل
│   │   ├── SiteNav.tsx
│   │   └── SiteFooter.tsx
│   ├── cms/
│   │   ├── ProjectsManager.tsx     # إدارة المشاريع والمخزون
│   │   └── LeadsBoard.tsx          # لوحة الاستفسارات
│   └── projects/
│       └── ProjectScene.tsx        # نموذج Three.js + فحص WebGL + Error Boundary + Fallback
├── lib/
│   ├── db.ts                       # طبقة SQL: Turso / SQLite / D1
│   ├── schema.ts                   # جداول قاعدة البيانات
│   ├── sales.ts                    # المشاريع، الاستفسارات، الإحصائيات، الصور
│   ├── sales-ui.ts                 # تنسيق الأرقام والحالات والتواريخ
│   ├── cliff-content.ts            # المحتوى الافتراضي للموقع + Normalization
│   └── cliff-store.ts              # قراءة وحفظ محتوى الموقع
├── portfolio-pack/                 # حقول البورتفوليو + الغلاف + الجاليري + فيديوهات
├── public/                         # ملفات ثابتة (فارغ حاليًا)
├── data/                           # SQLite محلي (لا يُرفع على Git)
├── .env.example                    # نموذج متغيرات البيئة
├── DEPLOY.md                       # دليل النشر المختصر
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

---

## التشغيل المحلي

### المتطلبات

- Node.js **22.5 أو أحدث** (المشروع يستخدم `node:sqlite` كبديل محلي).
- npm (موجود مع Node).
- حساب Turso اختياري للتطوير؛ يمكنك التشغيل بدون أي خدمة.

### الخطوات

```bash
# 1. استنساخ المستودع
git clone https://github.com/atyam972-ops/saltline-builders.git
cd saltline-builders

# 2. تثبيت الحزم من الـlockfile
npm ci

# 3. (اختياري) متغيرات البيئة
cp .env.example .env.local
# عدّل .env.local إذا أردت الاتصال بـ Turso

# 4. التشغيل
npm run dev
```

افتح http://localhost:3000

- بدون `DATABASE_URL` سيكتب الموقع ملف SQLite محليًا في `data/saltline.db`، وينشئ الجداول ويزرع 4 مشاريع تجريبية تلقائيًا.
- لوحة التحكم: http://localhost:3000/cms

### أوامر npm

| الأمر | الوظيفة |
| --- | --- |
| `npm run dev` | تشغيل سيرفر التطوير على المنفذ 3000 |
| `npm run build` | بناء الإنتاج (Next.js 16 / Turbopack) |
| `npm run start` | تشغيل نسخة الإنتاج على المنفذ 3000 |
| `npm run lint` | تشغيل ESLint (غير مهيأ بالكامل) |
| `npx tsc --noEmit` | فحص TypeScript بدون إخراج |

---

## متغيرات البيئة

أنشئ `.env.local` في جذر المشروع. **لا ترفع هذا الملف على Git أبدًا** (مستثنى في `.gitignore`).

| المتغير | إلزامي؟ | الوصف |
| --- | --- | --- |
| `DATABASE_URL` | للإنتاج | رابط قاعدة Turso، مثل `libsql://your-db-your-name.turso.io` |
| `DATABASE_AUTH_TOKEN` | للإنتاج | توكن قاعدة Turso |
| `SQLITE_PATH` | اختياري | مسار ملف SQLite المحلي عند غياب `DATABASE_URL` (الافتراضي `data/saltline.db`) |

- يدعم الكود أيضًا `TURSO_DATABASE_URL` و`TURSO_AUTH_TOKEN` كأسماء بديلة.
- على Cloudflare Workers يمكن استخدام D1 binding بالاسم `DB` بدون متغيرات.
- على Vercel: أضف `DATABASE_URL` و`DATABASE_AUTH_TOKEN` في **Settings → Environment Variables** لكل البيئات (Production, Preview, Development).

---

## قاعدة البيانات

### الجداول (تُنشأ تلقائيًا عند أول اتصال)

| الجدول | المحتوى |
| --- | --- |
| `site_content` | صف واحد بالمفتاح `cliff` فيه كل نصوص الموقع (JSON) |
| `projects` | المشاريع: الـslug، العنوان، المكان، السنة، الحالة، السعر، العملة، المساحة، الغرف، الوصف، القصة، الحقائق، الغلاف، الصور، المميزات، النشر، الترتيب |
| `leads` | الاستفسارات: الاسم، البريد، الهاتف، الرسالة، المشروع، الميزانية، المرحلة، ملاحظة، التواريخ |
| `media` | الصور المرفوعة (Base64) مع نوعها وحجمها |
| `meta` | مفاتيح داخلية (مثل `sales_seed` و`sales_copy_v2`) لمنع إعادة الزرع |

### الزرع التلقائي (Seeding)

عند أول تشغيل على قاعدة فارغة:
- تُزرع 4 مشاريع تجريبية (Cliff House, Sun Terrace, Olive Steps, Cypress Court) بنصوصها وحقائقها وصورها.
- المحتوى الافتراضي للموقع موجود في `lib/cliff-content.ts` ويُستخدم لو جدول `site_content` فارغ.
- تُنفَّذ أوامر `CREATE TABLE IF NOT EXISTS` والأعمدة الجديدة تلقائيًا في `lib/sales.ts`.

### إنشاء قاعدة Turso (للإنتاج)

```bash
# ثبّت Turso CLI (مرة واحدة)
curl -sSfL https://get.tur.so/install.sh | bash

turso auth signup
turso db create saltline-builders
turso db show saltline-builders --url        # هذا هو DATABASE_URL
turso db tokens create saltline-builders     # هذا هو DATABASE_AUTH_TOKEN
```

ضع القيمتين في Vercel وفي `.env.local` للتطوير إن أردت.

### نسخ احتياطي

```bash
turso db shell saltline-builders ".dump" > backup.sql
```

---

## لوحة التحكم `/cms`

### 1. نظرة عامة — `/cms`

- **Stock value:** قيمة الوحدات غير المبيعة (For sale + Reserved).
- **Signed / sold:** قيمة الوحدات المبيعة.
- **Open pipeline:** مجموع ميزانيات الاستفسارات المفتوحة.
- **Conversion:** نسبة الفوز من إجمالي (فوز + خسارة).
- جداول: الوحدات، مسار الاستفسارات، حالة النشر، أحدث الاستفسارات، أكبر الوحدات.

### 2. المشاريع والمخزون — `/cms/projects`

- **New project:** إضافة مشروع جديد (العنوان، الـslug، المكان، السنة، الحالة، السعر، العملة، المساحة، غرف النوم، الوصف، القصة، الحقائق، المميزات، الصور، الغلاف، النشر).
- **رفع الصور:** زر Upload يرفع الصورة إلى `/api/media` ويخزنها في قاعدة البيانات. الحد الأقصى 4 ميجا للصورة.
- **Publish / Hide:** إخفاء المشروع يزيله من `/projects` وصفحاته العامة.
- **Delete:** يحذف المشروع نهائيًا.

### 3. الاستفسارات — `/cms/leads`

- كل رسالة من نموذج `/contact` تظهر هنا تلقائيًا بحالة **New**.
- غيّر المرحلة من القائمة: New → Contacted → Won / Lost.
- اكتب ملاحظة للفريق — تُحفظ عند مغادرة الحقل.
- Delete لحذف الاستفسار.

### 4. استوديو المحتوى — `/cms/cliff`

- يعرض كل أقسام الموقع: Navigation، Hero (النسختان)، Proof (العناوين والأرقام)، المشاريع الأربعة (الاسم، القيمة، الوصف)، مراحل العملية الأربع (العناوين، الفقرات، العناصر، التعليقات)، الصورة الختامية، التذييل، وصفحات Projects / About / Contact.
- **Save changes** يحفظ كل شيء في `site_content`، والموقع العام يقرأه فورًا لأن الصفحات `force-dynamic`.
- **Reset** يعيد القيم المحفوظة سابقًا للصفحة الحالية.

### تغيير الصور الرئيسية

روابط الصور الافتراضية موجودة في `lib/cliff-content.ts` (ثابت `CDN`) داخل `media`:
- `plate` — صورة الغلاف الأولى.
- `gallery` — شبكة الصور 2×2 المستخدمة في بطاقات المعرض.
- `process` — شبكة الصور 2×2 المستخدمة في مراحل العملية.
- `band` — صورة القسم الختامي.
- `video` — فيلم البناء (MP4، يجب أن يكون H.264 وبه 250 إطارًا تقريبًا بمعدل 25 fps ليطابق `FRAMES`/`FPS` في `components/cliff/build-frames.ts`).

> هذه الروابط غير قابلة للتعديل من `/cms`. لتغييرها: عدّل `CLIFF_DEFAULT.media` في `lib/cliff-content.ts` ثم أعد النشر. لو كانت قاعدة البيانات تحتوي محتوى محفوظًا، حدّث قيم `media` من API أو أعد حفظ المحتوى.

---

## كيف تعمل الواجهة

### الصفحة الرئيسية (`components/cliff/CliffExperience.tsx`)

- **Character splitting:** العناوين الكبيرة تُقسَّم لحروف وتظهر واحدًا بعد الآخر.
- **Load reveal:** أعمدة قماشية (Canvas) تكشف الصورة الأولى عند التحميل.
- **Hero film:** `build-frames.ts` ينشئ Worker يفكّ ملف MP4 بـ mp4box.js ثم `VideoDecoder` (WebCodecs)، ويحوّل الإطارات إلى JPEG عبر Workers داخلية و`OffscreenCanvas`، ثم ترسم `CliffExperience` الإطارات على Canvas حسب موضع التمرير. لو `VideoDecoder` غير متاح، هناك مسار بديل بـ `<video>` مع `currentTime`.
- **Gallery:** قسم مثبّت (Sticky) بارتفاع 4 شاشات تقريبًا؛ التمرير العمودي يحرك البطاقات أفقيًا مع دوران `rotateY`، وعند تغيير البطاقة يعمل Scramble للعنوان وCount-up للسعر.
- **Process:** أربع بطاقات نصية تمر أمام Panel صورة ثابت، مع Wipe بين خلايا شبكة الصور 2×2.
- **Band:** صورة ختامية مع Parallax خفيف وطبقة Wash.
- **Lenis:** تمرير ناعم يُحمَّل من unpkg في الصفحة الرئيسية فقط، ويتوقف لو `prefers-reduced-motion: reduce`.

### صفحة المشروع (`components/projects/ProjectScene.tsx`)

- نموذج صغير من مكعبات (حوائط، بلاطات، زجاج) يتكون داخل `<Canvas>` من React Three Fiber.
- يدور تلقائيًا ويتبع مؤشر الفأرة، ويتوقف مع `prefers-reduced-motion`.
- **فحص WebGL:** قبل إنشاء الـCanvas يتم اختبار `webgl2` / `webgl` / `experimental-webgl`. لو غير متاح لا يُنشأ Canvas أصلًا.
- **Error Boundary:** أي خطأ أثناء إنشاء WebGL أو الرسم لا يُسقط الصفحة؛ يعرض `SceneFallback` (صورة المشروع + رسالة «3D model unavailable — showing the house photo.»).

### قاعدة البيانات (`lib/db.ts`)

- اختيار تلقائي: `DATABASE_URL` → Turso (libSQL) عبر `@libsql/client/web`، أو D1 على Workers، أو SQLite محلي عبر `node:sqlite`.
- كل الاستعلامات SQLite قياسية، لذا تعمل على الثلاثة دون تغيير.

---

## البناء والنشر

### بناء محلي

```bash
npm ci
npx tsc --noEmit
npm run build
npm run start   # http://localhost:3000
```

### النشر على Vercel (الإنتاج)

المشروع مربوط بمشروع Vercel باسم `saltline-cliff`، والرابط العام:
**https://saltline-cliff.vercel.app**

1. تأكد من وجود المتغيرين في Vercel (**Settings → Environment Variables**):
   - `DATABASE_URL`
   - `DATABASE_AUTH_TOKEN`
2. من جهاز عليه Vercel CLI:

```bash
npm i -g vercel
vercel login
vercel link            # اختر مشروع saltline-cliff
vercel env ls          # تأكد من وجود المتغيرين
vercel deploy --prod --yes
```

3. أو استخدم `VERCEL_TOKEN` من إعدادات المشروع:

```bash
export VERCEL_TOKEN=...   # ضعه في الأسرار، لا تكتبه في الكود
npx vercel@latest deploy --prod --yes
```

> ملف `.vercel` لا يُرفع على Git (مستثنى في `.gitignore`). بعد الاستنساخ نفّذ `vercel link` مرة واحدة.

### النشر على Cloudflare / Freebuff Sites (اختياري)

الملفان `freebuff.open-next.config.ts` و`freebuff.wrangler.jsonc` مضبوطان لبناء OpenNext على Cloudflare Workers مع D1 وR2. إن لم تستخدم Freebuff Sites يمكنك تجاهلهما.

---

## الفحوصات

```bash
# فحص الأنواع
npx tsc --noEmit

# بناء الإنتاج
npm run build

# فحص سريع للرابط اللايف
curl -I https://saltline-cliff.vercel.app
```

للتحقق من صفحة المشروع بدون WebGL: افتح Chrome ثم عطّل WebGL (أو استخدم جهازًا/متصفحًا لا يدعمه) وافتح `/projects/cliff-house`. يجب أن تظهر الصفحة كاملة مع صورة البيت بدل النموذج، وليس صفحة «This page couldn't load».

---

## ملاحظات وقيود

- **مشروع Concept:** لا يوجد عميل حقيقي، ولا أرقام مبيعات أو زيارات أو تحويلات حقيقية.
- **البيانات المؤقتة:** العنوان `14 Harbour Row, Valletta`، الهاتف `+356 2100 0000`، البريد `hello@saltline.builders`، وأسماء الفريق كلها تجريبية. غيّرها من `/cms/cliff`.
- **بدون مصادقة:** `/cms` مفتوح لأي زائر. قبل الاستخدام الحقيقي أضف تسجيل دخول (مثل Vercel Authentication أو Clerk أو Auth.js) واحمِ مسارات `/api/*` المناسبة.
- **الصور المرفوعة:** تُخزن Base64 داخل جدول `media` (حد 4 MB للصورة). للاستخدام المكثف استخدم خدمة تخزين مثل Vercel Blob أو Cloudflare R2.
- **فيلم الـHero:** يحتاج اتصالًا بـ CloudFront (روابط `d8j0ntlcm91z4.cloudfront.net`) و إلى متصفح يدعم WebCodecs للحصول على التمرير الناعم؛ بدون ذلك يعمل المسار البديل.
- **GSAP:** حزمة موجودة في `package.json` وغير مستخدمة؛ يمكن حذفها عند تنظيف الاعتماديات.
- **lint:** `npm run lint` غير مهيأ بالكامل؛ الفحص المعتمد حاليًا هو `tsc` + `next build`.

---

## سجل التحديثات

- **12 ديسمبر 2026** — أول تصور للصفحة الرئيسية والاتجاه البصري.
- **13 ديسمبر 2026** — تجربة Cliff House: فيلم البناء مع التمرير، معرض المشاريع المثبّت، مراحل العملية الأربع، الصفحات الداخلية، وأول نشر على Vercel.
- **14 ديسمبر 2026** — طبقة بيانات المشاريع ولوحة المبيعات: المشاريع والمخزون، رفع الصور، مسار الاستفسارات، نموذج التواصل، استوديو المحتوى، صفحات المشاريع، والنموذج ثلاثي الأبعاد.
- **15 ديسمبر 2026** — اللمسات الأخيرة: الموبايل، القائمة والتذييل، تنظيف قاعدة البيانات، ونشر نسخة الإنتاج.
- **15 ديسمبر 2026 — إصلاح صفحة المشروع:** كانت صفحة `/projects/[slug]` تعرض «This page couldn't load» على المتصفحات التي لا تدعم WebGL لأن إنشاء `WebGLRenderer` كان يُسقط الصفحة. أضيف فحص WebGL قبل الرسم، وError Boundary حول الـCanvas، وFallback يعرض صورة المشروع. تم اختبار الحالتين (WebGL مفعّل / معطّل) محليًا.

---

## ملفات البورتفوليو

مجلد `portfolio-pack/` يحتوي كل ما يلزم لإضافة المشروع إلى البورتفوليو:

| الملف | الاستخدام |
| --- | --- |
| `portfolio-pack/portfolio-fields.md` | كل حقول الفورم (عربي + إنجليزي): العنوان، الوصف، التحدي، الحل، المميزات، النتائج، المدة، العميل، التقنيات، SEO، وسجل التحديثات |
| `portfolio-pack/README.md` | ملخص سريع وملاحظات الأمانة |
| `portfolio-pack/media/cover.png` | الغلاف 1600×900 |
| `portfolio-pack/media/gallery-*.png` | صور الجاليري 1440×900 |
| `portfolio-pack/media/01-home-screen-recording.mp4` | تسجيل الصفحة الرئيسية (51 ثانية) |
| `portfolio-pack/media/02-full-site-tour.mp4` | جولة الصفحات الداخلية واللوحة (41 ثانية) |
| `portfolio-pack/media/00-full-showcase.mp4` | الفيديوهان مدموجان (1:32) |
| `portfolio-pack/saltline-portfolio-media.zip` | كل الميديا في ملف واحد |

---

## الترخيص والحقوق

مشروع شخصي للبورتفوليو. الكود والتصميم من تنفيذ **Mahmoud Atya Kasem** © 2026. الروابط والصور الخارجية (CloudFront / images.higgs.ai) تخص مصادرها الأصلية. لا يوجد ملف ترخيص مفتوح المصدر؛ جميع الحقوق محفوظة لصاحب المشروع.
