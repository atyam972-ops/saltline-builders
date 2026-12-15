# Portfolio form — ready to paste

> **Before you start:** this project is **Saltline Builders — Cliff House**, not an academy. The form still says “Academy Website / موقع أكاديمية”. Replace the title, the slugs and the short description with the values below.

---

## Basics

**Status**
`Completed` — the site is live and the sales desk works. Use `In progress` only if you still plan to change it.

**Display order**
`30` (keep your current order)

**ID**
`saltline-builders` (stable; do not reuse `academy-website`)

**Flags**
- Featured on the homepage: **on**
- Archived: **off**

**Title — English**
Saltline Builders — Cliff House

**Title — Arabic**
سولتلاين بيلدرز — كليف هاوس

**Category**
Web Design & Development — تصميم وتطوير مواقع
(If your category list has no such option, keep **Redesign — إعادة تصميم**.)

**English slug**
`saltline-builders`

**Arabic slug**
`سولتلاين-بيلدرز`

---

## Short description

**English**
A concept website for a coastal building studio: a scroll-driven build film, a live project catalogue, and a sales desk that runs the whole site.

**العربية**
موقع تجريبي لاستوديو بناء ساحلي: فيلم بناء يتحرك مع التمرير، وكتالوج مشاريع حي، ولوحة مبيعات تدير الموقع بالكامل.

---

## Case study

### The challenge — English

A building studio sells trust before it sells a house. Most studio sites are flat brochures: a logo, a phone number and a gallery. They do not show the craft behind the work, they cannot take an enquiry without an email client, and every text change needs a developer.

The brief for this concept project: make the building process itself the story, keep the site fast on a phone, and give the studio one place to manage houses, prices and enquiries.

### The challenge — العربية

استوديو البناء يبيع الثقة قبل أن يبيع البيت. معظم مواقع الاستوديوهات كتيّبات مسطحة: شعار ورقم هاتف ومعرض صور. لا توضح الحرفة وراء العمل، ولا تستقبل الاستفسارات دون بريد إلكتروني، وكل تعديل نصي يحتاج مطورًا.

المطلوب في هذا المشروع التجريبي: أن تصبح رحلة البناء نفسها هي الحكاية، وأن يظل الموقع سريعًا على الهاتف، وأن يحصل الاستوديو على مكان واحد لإدارة البيوت والأسعار والاستفسارات.

### Approach and solution — English

I built the site around one idea: the house is assembled as you scroll. The hero is a 250-frame build film, decoded in the browser with WebCodecs and scrubbed by scroll position, so the visitor sees the cliff house rise from rock to handover. Below it, a pinned horizontal gallery presents four projects, and a four-stage process section wipes between site survey, structure, build and handover.

The visual language is warm limestone, ink and brass, with Inter Tight and a single wave mark. Behind the pages, a Turso (libSQL) database holds the projects, site copy and enquiries. A small sales desk at `/cms` lets the studio add a house, upload photos, change prices and status, edit every headline, and move enquiries through New → Contacted → Won/Lost. The project page adds a live Three.js model that turns with the pointer.

Everything is server-rendered Next.js, with the heavy film work pushed to Web Workers so scrolling stays smooth.

### Approach and solution — العربية

بنيت الموقع حول فكرة واحدة: البيت يُبنى أمامك أثناء التمرير. الواجهة الأولى فيلم بناء من 250 إطارًا، يُفكّ ترميزه داخل المتصفح بتقنية WebCodecs ويُتحكم فيه بموضع التمرير، فيرى الزائر بيت الجرف ينهض من الصخر حتى التسليم. أسفله معرض أفقي مثبّت يعرض أربعة مشاريع، وقسم عملية من أربع مراحل ينتقل بين المسح والهيكل والبناء والتسليم.

الهوية بصرية دافئة: حجر جيري وحبر ونحاس، بخط Inter Tight وعلامة موجة واحدة. خلف الصفحات قاعدة بيانات Turso (libSQL) تحفظ المشاريع ونصوص الموقع والاستفسارات. لوحة تحكم صغيرة في `/cms` تتيح للاستوديو إضافة بيت ورفع صوره وتغيير السعر والحالة وتعديل كل عنوان ونقل الاستفسارات من جديد ← تم التواصل ← فوز/خسارة. صفحة المشروع تضيف نموذجًا ثلاثي الأبعاد بـ Three.js يدور مع مؤشر الفأرة.

كل شيء يعمل بـ Next.js على الخادم، وأعمال الفيلم الثقيلة داخل Web Workers حتى يظل التمرير سلسًا.

### Features — English (one per line)

- Scroll-scrubbed hero film: 250 frames decoded in the browser, no video seek stutter
- Pinned horizontal project gallery with 3D card rotation and animated prices
- Four-stage process section with image wipes and sticky captions
- Live project catalogue: prices, status, bedrooms, area, features and gallery
- Project pages with an interactive Three.js architectural model
- Contact form that writes enquiries straight into the sales desk
- Sales desk: stock value, signed value, pipeline, conversion and latest enquiries
- Projects & stock manager with photo upload and publish/hide
- Content studio: every headline, paragraph, stat and footer line is editable
- Responsive layout with reduced-motion support and a mobile-first fallback
- One SQLite-compatible database across local, Turso and Cloudflare D1

### Features — العربية (سطر لكل عنصر)

- فيلم بناء في الواجهة يتحرك مع التمرير: 250 إطارًا تُفكّ في المتصفح دون تقطيع
- معرض مشاريع أفقي مثبّت مع دوران ثلاثي الأبعاد للبطاقات وأسعار متحركة
- قسم عملية من أربع مراحل مع انتقالات صور وتعليقات ثابتة
- كتالوج مشاريع حي: الأسعار والحالة وغرف النوم والمساحة والمزايا والمعرض
- صفحات مشاريع بنموذج معماري تفاعلي ثلاثي الأبعاد بـ Three.js
- نموذج تواصل يرسل الاستفسار مباشرة إلى لوحة المبيعات
- لوحة مبيعات: قيمة المخزون والمبيعات والـPipeline والتحويل وأحدث الاستفسارات
- إدارة المشاريع والمخزون مع رفع الصور والنشر/الإخفاء
- استوديو محتوى: كل عنوان وفقرة ورقم وسطر تذييل قابل للتعديل
- تصميم متجاوب يدعم تقليل الحركة ونسخة موبايل أولًا
- قاعدة بيانات واحدة متوافقة مع SQLite تعمل محليًا وعلى Turso وCloudflare D1

### Verified results — English (one per line, shipped only)

- Live in production at https://saltline-cliff.vercel.app
- 4 public pages, 4 project pages and 4 sales-desk screens, one codebase
- 4 projects, 4 process stages and a 250-frame hero film, with every headline editable from `/cms`
- Contact form → database → enquiries pipeline (New / Contacted / Won / Lost)
- 250-frame hero film decoded client-side, with no pre-rendered video seek
- Runs on Vercel with Turso (libSQL), with a local SQLite fallback for development

### Verified results — العربية (سطر لكل عنصر)

- منشور فعليًا على https://saltline-cliff.vercel.app
- 4 صفحات عامة و4 صفحات مشاريع و4 شاشات للوحة المبيعات، بكود واحد
- 4 مشاريع و4 مراحل عملية وفيلم واجهة من 250 إطارًا، وكل عنوان قابل للتعديل من `/cms`
- نموذج التواصل ← قاعدة البيانات ← مسار الاستفسارات (جديد / تم التواصل / فوز / خسارة)
- فيلم واجهة من 250 إطارًا يُفكّ داخل المتصفح، دون فيديو جاهز
- يعمل على Vercel مع Turso (libSQL)، وSQLite محلي للتطوير

### Timeline

4 days — 12 to 15 December 2026

**العربية**
4 أيام — من 12 إلى 15 ديسمبر 2026

### Client (shipped only)

Concept project — Saltline Builders (fictional studio)

**العربية**
مشروع مفهوم — سولتلاين بيلدرز (استوديو خيالي)

> There is no real client. Leave the field empty if your form only accepts real clients.

---

## Media

### Cover

Upload `media/cover.png` (1600 × 900). It shows the Cliff House mid-build with the headline “Walls of stone and open sea”.

Alternative: `media/cover-01-home-16x9.png` (the opening state).

### Gallery

Upload in this order. The caption shows under the image on the project page.

| # | File | Caption — English | Caption — العربية |
| --- | --- | --- | --- |
| 1 | `gallery-01-home-hero.png` | Home hero: the finished cliff house and the opening headline | الواجهة الرئيسية: بيت الجرف مكتملًا مع العنوان الافتتاحي |
| 2 | `gallery-02-home-hero-build.png` | Scroll-scrubbed build film: the house rises as you scroll | فيلم البناء: ينهض البيت مع التمرير |
| 3 | `gallery-04-home-projects.png` | Pinned horizontal gallery: four projects with their values | معرض أفقي مثبّت: أربعة مشاريع بقيمها |
| 4 | `gallery-06-home-process.png` | Four-stage process with sticky image wipes | مراحل البناء الأربع مع انتقالات الصور |
| 5 | `gallery-09-projects-page.png` | Projects page, generated from the database | صفحة المشاريع، مولّدة من قاعدة البيانات |
| 6 | `gallery-10-project-detail-3d.png` | Project page with a live Three.js model | صفحة المشروع مع نموذج Three.js حي |
| 7 | `gallery-13-contact.png` | Contact page and enquiry form | صفحة التواصل ونموذج الاستفسار |
| 8 | `gallery-14b-cms-sales-overview-top.png` | Sales desk: stock, signed value, pipeline and conversion | لوحة المبيعات: المخزون والمبيعات والـPipeline والتحويل |
| 9 | `gallery-15-cms-projects.png` | Projects & stock manager with photo upload | إدارة المشاريع والمخزون مع رفع الصور |
| 10 | `gallery-16-cms-content-studio.png` | Content studio: every line on the site is editable | استوديو المحتوى: كل سطر في الموقع قابل للتعديل |

Extra images if you want a longer gallery: `gallery-03-home-proof.png`, `gallery-05-home-projects-2.png`, `gallery-06b-home-process-2.png`, `gallery-07-home-band.png`, `gallery-08-home-footer.png`, `gallery-09b-projects-page-cases.png`, `gallery-11-project-story.png`, `gallery-12-about.png`, `gallery-14-cms-sales-overview.png`, `gallery-17-cms-enquiries.png`.

### Video

- `media/01-home-screen-recording.mp4` — 51 s, 1280 × 720, 24 fps. The full home page: build film, proof, four projects, four build stages, final band and footer.
- `media/02-full-site-tour.mp4` — 41 s tour: projects, project page with the 3D model, about, contact, and the four sales-desk screens.
- `media/00-full-showcase.mp4` — both videos joined, 1 min 32 s. Use this if the form takes one video.

If your site only accepts a video URL, upload the MP4 to YouTube, Vimeo or your host and paste the link.

---

## Links and stack

**Live URL**
https://saltline-cliff.vercel.app

**Repository URL**
https://github.com/atyam972-ops/saltline-builders

**Technologies (comma separated)**
Next.js 16.4 (App Router), React 19, TypeScript 5.6, Tailwind CSS 3.4, Three.js, React Three Fiber, Framer Motion, Turso (libSQL), @libsql/client, WebCodecs, mp4box.js, Web Workers, Canvas 2D, Lenis, Vercel, next/font (Inter Tight)

---

## SEO

**SEO title**
Saltline Builders — Coastal homes, built on the cliff

**SEO description**
Saltline Builders designs and builds custom coastal homes. Explore Cliff House, recent projects, the four-stage build process, and enquire about your own site.

**SEO title — العربية**
سولتلاين بيلدرز — بيوت ساحلية مبنية على الجرف

**SEO description — العربية**
سولتلاين بيلدرز تصمم وتبني بيوتًا ساحلية مخصصة. استكشف كليف هاوس وأحدث المشاريع ومراحل البناء الأربع، وأرسل استفسارًا عن أرضك.

---

## Extra details for the case study page

### Who it is for

A concept brand for a small coastal building studio in Malta. The site speaks to two audiences at once: people who want a house built on a difficult site, and studios that need a project catalogue with a sales pipeline behind it. In the portfolio it shows clients how an experience-led marketing site can also run the day-to-day work.

**العربية**
علامة تجريبية لاستوديو بناء ساحلي صغير في مالطا. الموقع يخاطب جمهورين معًا: من يريد بناء بيت على أرض صعبة، والاستوديوهات التي تحتاج كتالوج مشاريع مع مسار مبيعات خلفه. وفي البورتفوليو يوضح للعملاء كيف يمكن لموقع تسويقي قائم على التجربة أن يدير العمل اليومي أيضًا.

### When it was made

12–15 December 2026. First Vercel deploy on 13 December; final production build on 15 December 2026.

**العربية**
من 12 إلى 15 ديسمبر 2026. أول نشر على Vercel في 13 ديسمبر، ونسخة الإنتاج النهائية في 15 ديسمبر 2026.

### Updates and changelog

- **12 Dec 2026** — First home-page concept and the visual direction.
- **13 Dec 2026** — Cliff House experience: scroll-scrubbed build film, pinned project gallery, four-stage process, inner pages, first Vercel deploy.
- **14 Dec 2026** — Projects data layer and sales desk: projects & stock, photo uploads, enquiries pipeline, contact form, content studio, project detail pages, interactive 3D model.
- **15 Dec 2026** — Final polish: mobile layout, navigation and footer, database/schema cleanup, production deploy.
- **15 Dec 2026** — Project page fix: a WebGL check, an error boundary and a photo fallback so the page no longer fails on browsers without WebGL.

**العربية**
- **12 ديسمبر 2026** — أول تصور للواجهة الرئيسية والاتجاه البصري.
- **13 ديسمبر 2026** — تجربة كليف هاوس: فيلم البناء مع التمرير، معرض المشاريع المثبّت، مراحل العملية الأربع، الصفحات الداخلية، وأول نشر على Vercel.
- **14 ديسمبر 2026** — طبقة بيانات المشاريع ولوحة المبيعات: المشاريع والمخزون، رفع الصور، مسار الاستفسارات، نموذج التواصل، استوديو المحتوى، صفحات المشاريع، والنموذج ثلاثي الأبعاد.
- **15 ديسمبر 2026** — اللمسات الأخيرة: الموبايل، القائمة والتذييل، تنظيف قاعدة البيانات، ونشر نسخة الإنتاج.
- **15 ديسمبر 2026** — إصلاح صفحة المشروع: فحص WebGL وError Boundary وبديل بصورة البيت حتى لا تفشل الصفحة على المتصفحات التي لا تدعم WebGL.

### Pages

- `/` — home: build film, proof, four projects, four process stages, final band
- `/projects` — project catalogue from the database
- `/projects/cliff-house`, `/projects/sun-terrace`, `/projects/olive-steps`, `/projects/cypress-court` — project pages with a 3D model, story, facts and gallery
- `/about` — studio story, values and team
- `/contact` — enquiry form and studio details
- `/cms` — sales overview: stock value, signed value, pipeline, conversion
- `/cms/projects` — projects & stock manager
- `/cms/leads` — enquiries pipeline
- `/cms/cliff` — content studio for every line on the public site

### Design notes

- Palette: limestone `#F4EDE4`, ink `#0E0E10`, brass `#C9A76B`
- Type: Inter Tight, oversized editorial headlines, wide-tracked small caps
- One wave mark, used in the navigation and the footer
- Motion: scroll-scrubbed film, pinned gallery, image wipes, character reveals, scramble and count-up numbers
- Reduced-motion support: the film and the smooth scroll switch off when the visitor asks for less motion

### How it works (technical)

- Next.js App Router with server components; every public page reads from the database at request time
- Turso (libSQL) in production; a local SQLite file for development; the same SQL runs on Cloudflare D1
- API routes for content, projects, media and leads
- Hero film: MP4 demuxed with mp4box.js in a Web Worker, decoded with WebCodecs, encoded to JPEG frames in nested workers, then drawn to a canvas as the page scrolls
- Project page: a small architectural model built from boxes and glass in Three.js, rendered with React Three Fiber
- Smooth scroll: Lenis, loaded only on the home page
- Images: remote photos proxied and resized through an image CDN; uploaded photos stored in the database and served from `/api/media/[id]`

### Limitations (say this if asked)

- The sales desk has no sign-in. It is a demo, not a secure client portal.
- The studio name, address, phone and email are placeholders for the concept brand.
- There are no real sales, traffic or conversion numbers. The results above are technical facts.
