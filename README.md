# 🛡️ C.O.R.E. AI — حارس التكاليف الذكي (Smart Cost Guard)

<div align="center">

**منصة ذكاء اصطناعي متكاملة (Full-Stack) لرصد وإيقاف الهدر المالي في المياه والكهرباء والإنترنت داخل المنشآت والشركات**

[![Node.js](https://img.shields.io/badge/Node.js-24+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/Database-SQLite_(node:sqlite)-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

*مشروع متكامل مقدم للمشاركة في مسابقة **شراع (Sheraa)** — جاهز للتشغيل الفوري، التكامل مع حساسات IoT، والرفع على GitHub*

</div>

---

## 📌 نظرة عامة على المشروع (Project Overview)

تُهدر المنشآت والمكاتب التجارية نسباً كبيرة من ميزانيتها التشغيلية سنوياً نتيجة **تسريبات المياه غير المكتشفة**، و**استمرار عمل التكييف والإضاءة خارج أوقات الدوام**، و**استهلاك الأجهزة الخاملة لسعة الشبكة**.

يقدّم **C.O.R.E. AI (حارس التكاليف الذكي)** حلاً برمجياً متكاملاً يجمع بين:
1. **واجهة أمامية تفاعلية عربية 100% (RTL)** بتصميم تنفيذي واضح وسهل الاستخدام.
2. **خادم خلفي (Backend API) ومحرك قرار ذكي (AI Decision Engine)** يحلل القراءات لحظياً ويقارنها بجدول الدوام الرسمي ومعدلات الاستهلاك الطبيعية.
3. **قاعدة بيانات SQLite مدمجة** تحفظ القراءات والتنبيهات والإجراءات وحالة الموارد والتقارير بشكل دائم.
4. **بث لحظي عبر Server-Sent Events (SSE)** وبوابة **IoT Webhook API** لربط الحساسات وأنظمة إدارة المباني (BMS) وأجهزة التوجيه الفعلية.

---

## 🎯 من البروتوتايب إلى نظام متكامل (Prototype → Full-Stack System)

| الميزة | البروتوتايب الأولي | المشروع المتكامل الحالي (Full-Stack) |
| :--- | :--- | :--- |
| **حفظ البيانات** | بيانات مؤقتة تضيع عند تحديث الصفحة | قاعدة بيانات **SQLite** تحفظ الموارد، القراءات، التنبيهات، والتقارير |
| **محرك القرار الذكي** | منطق ثابت داخل المتصفح | محرك تحليلي في الخادم (`agentEngine.js`) بقواعد قابلة للتعديل عبر الواجهة |
| **التنفيذ اليدوي والتلقائي** | عرض اقتراح فقط في الوضع اليدوي | تنفيذ فوري بضغطة زر في الوضع اليدوي + إغلاق تلقائي فوري في وضع **AI Auto-Pilot** |
| **الربط مع الحساسات (IoT)** | غير متوفر | بوابة رسمية `POST /api/v1/telemetry/ingest` محمية بـ `x-api-key` |
| **التحديث اللحظي** | تحديث محلي فقط | بث لحظي عبر **SSE** (`/api/stream`) يحدّث جميع المتصفحات المفتوحة فوراً |
| **التقارير المالية** | معاينة وطباعة فقط | طباعة + حفظ نسخ تاريخية في DB + تصدير فوري بصيغتي **CSV** و **JSON** |
| **الاختبارات والنشر** | غير متوفر | اختبارات آلية (`node --test`) + ملفات `Dockerfile` و `docker-compose.yml` |

---

## ✨ المزايا والواجهات الرئيسية

### 1. الصفحة الترحيبية (`/`)
- عرض تعريفي واضح للمشكلة والحل، المرافق الثلاثة، وآلية عمل الوكيل في 4 خطوات (**يراقب ← يكتشف ← يتصرف ← يُوثّق**).

### 2. لوحة التحكم التنفيذية (`/dashboard`)
- **تبديل وضع الوكيل (`AI Auto-Pilot`)**:
  - **يدوي (`Manual`)**: يحلّل القراءات ويقترح الإجراء مع زر **"تنفيذ الإجراء المقترح الآن"**.
  - **تلقائي (`Auto-Pilot`)**: يتدخل فوراً لإيقاف المورد المهدر وتوثيق التوفير دون تدخل بشري، مع حماية كاملة لأوقات **ذروة العمل الرسمية** لمنع تعطيل الإنتاجية.
- **شريط المحاكاة والاختبار**:
  - التحكم بوقت المحاكاة (`أثناء الدوام الرسمي`، `قرب نهاية الدوام`، `خارج أوقات الدوام`).
  - 4 سيناريوهات اختبار سريعة: *تسريب مياه بعد الدوام*، *مكتب فارغ بعد الدوام*، *حاسوب خامل — حالة حدّية*، *ذروة عمل طبيعية*.
  - نموذج إدخال قراءات مخصصة لأي مورد مع حساب التعرفة تلقائياً.
- **مؤشرات الأداء (KPIs) والرسوم البيانية التفاعلية**: مقارنة الخسارة النشطة مقابل التوفير المحقق لكل مرفق.
- **سجل التنبيهات المصنّفة**: تصفية حسب الشدة (`هدر حرج`، `تحذير`، `طبيعي`) مع دعم استبدال القراءات القديمة ومنع احتساب الخسائر مرتين.

### 3. واجهات الموارد المستقلة
- **واجهة المياه (`/water` — Water Guard)**: مراقبة التدفق (لتر/دقيقة)، رسم بياني للمعدل الطبيعي مقابل الفعلي، إضافة صمامات جديدة، وتشغيل/إيقاف الصمامات.
- **واجهة الكهرباء (`/power` — Power Guard)**: مراقبة الأحمال (واط)، مقارنة الأحمال بالحدود الطبيعية، إضافة قواطع جديدة، وفصل/تشغيل القواطع.
- **واجهة الإنترنت (`/internet` — Network & PC Guard)**: مراقبة سرعة السحب (Mbps) ومدة الخمول لكل جهاز، مع جدول تحكم مباشر لقطع الإنترنت أو إعادته عن الأجهزة الخاملة.

### 4. القواعد والتكامل البرمجي (`/rules`)
- تعديل وحفظ اسم المنشأة، معاملات الهدر للمياه والكهرباء، سماحية ذروة العمل، وعتبة الخمول وسرعة السحب للإنترنت.
- أداة اختبار مباشرة لبوابة **IoT Webhook API** لإرسال حزم بيانات ومشاهدة استجابة الخادم.

### 5. التقرير المالي الذكي (Smart Financial Report)
- تقرير إداري متكامل يعرض الخسائر التي أُوقفت، الخسائر النشطة، صافي التوفير، والإجراءات الموثّقة.
- يدعم **الطباعة المباشرة (`window.print()`)**، **حفظ نسخة في قاعدة البيانات**، والتصدير بصيغة **CSV** (متوافق مع Excel بالعربية UTF-8 BOM) أو **JSON**.

---

## 🏗️ المعمارية وهيكل المشروع (Architecture & Structure)

```mermaid
flowchart LR
    UI["Frontend (React + TypeScript + Tailwind + Recharts)"] <-->|REST API & SSE| API["Backend API (Node.js + Express)"]
    IOT["IoT Sensors / BMS / Routers"] -->|POST /api/v1/telemetry/ingest| API
    API <--> ENGINE["C.O.R.E. AI Decision Engine"]
    ENGINE <--> DB[("SQLite Database (node:sqlite)")]
```

```text
core-ai-cost-guard/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   └── database.js         # مخطط SQLite والبذور الأولية (Seeds)
│   │   ├── engine/
│   │   │   └── agentEngine.js      # محرك الذكاء الاصطناعي، القواعد، وحساب التكاليف
│   │   ├── routes/
│   │   │   └── api.js              # نقاط النهاية REST + IoT Webhook + التصدير
│   │   ├── utils/
│   │   │   └── sse.js              # بث التحديثات اللحظية (Server-Sent Events)
│   │   └── server.js               # خادم Express وتقديم الواجهة المبنية
│   ├── tests/
│   │   └── engine.test.js          # اختبارات وحدة وتكامل شاملة (node --test)
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.ts           # عميل API والاشتراك اللحظي في SSE
│   │   ├── components/             # مكونات الواجهة (AutoPilot, SimulationBar, AlertLog, ReportModal...)
│   │   ├── context/AppContext.tsx  # إدارة الحالة المركزية المتزامنة مع الخادم
│   │   ├── pages/                  # Landing, Dashboard, Water, Power, Internet, Rules
│   │   └── types/index.ts
│   ├── Dockerfile
│   └── package.json
├── scripts/
│   └── dev.js                      # تشغيل الواجهة والخادم معاً بأمر واحد
├── docker-compose.yml              # تشغيل كامل عبر Docker
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 طريقة التشغيل المحلية (Quick Start)

### المتطلبات الأساسية
- **Node.js 22.5+** (يُفضّل **Node.js 24+** لاستخدام `node:sqlite` المدمج دون الحاجة لأي أدوات بناء خارجية).
- **npm 10+**

### 1. استنساخ المشروع وتثبيت الحزم
```bash
git clone <رابط-المستودع-على-GitHub>
cd core-ai-cost-guard
npm run install:all
```

### 2. تشغيل وضع التطوير (Frontend + Backend معاً)
```bash
npm run dev
```
- **الواجهة الأمامية (Frontend):** `http://localhost:5173`
- **الخادم الخلفي (Backend API):** `http://localhost:4000`

### 3. بناء وتشغيل نسخة الإنتاج (Production Mode)
```bash
npm run build
npm start
```
سيقوم الخادم بتقديم الواجهة المبنية والـ API معاً على المنفذ `http://localhost:4000`.

### 4. تشغيل الاختبارات الآلية (Automated Tests)
```bash
npm test
```

### 5. التشغيل عبر Docker (اختياري)
```bash
docker compose up --build
```
ثم افتح المتصفح على `http://localhost:5173`.

---

## 🔌 توثيق نقاط النهاية البرمجية (API Reference)

| الطريقة | المسار | الوصف |
| :--- | :--- | :--- |
| `GET` | `/api/health` | التحقق من صحة الخادم وحالة البث اللحظي |
| `GET` | `/api/stream` | قناة Server-Sent Events للتحديث الفوري |
| `GET` | `/api/dashboard` | جلب حالة اللوحة، المؤشرات، الموارد، والتنبيهات |
| `POST` | `/api/simulate/scenario` | تشغيل سيناريو محاكاة وحفظ النتائج |
| `POST` | `/api/readings` | إرسال قراءة مخصصة وتقييمها عبر محرك الذكاء الاصطناعي |
| `POST` | `/api/v1/telemetry/ingest` | بوابة استقبال قراءات الحساسات الخارجية (`x-api-key`) |
| `POST` | `/api/resources` | إضافة صمام أو قاطع أو جهاز جديد |
| `POST` | `/api/resources/:id/toggle` | فتح/إغلاق صمام أو قاطع أو قطع/إعادة الإنترنت |
| `POST` | `/api/actions/:alertId/execute` | اعتماد وتنفيذ إجراء مقترح يدوياً |
| `PATCH` | `/api/settings` | تحديث وضع Auto-Pilot ووقت المحاكاة والقواعد |
| `GET` | `/api/reports/financial` | استعراض التقرير المالي والنسخ المحفوظة |
| `POST` | `/api/reports/snapshot` | حفظ لقطة مالية في قاعدة البيانات |
| `GET` | `/api/reports/export?format=csv\|json` | تنزيل التقرير المالي بصيغة CSV أو JSON |
| `POST` | `/api/reset` | إعادة ضبط جلسة العرض إلى القيم الأولية |

### مثال ربط حساس خارجي عبر `curl`
```bash
curl -X POST http://localhost:4000/api/v1/telemetry/ingest \
  -H "Content-Type: application/json" \
  -H "x-api-key: core-ai-demo-key-2026" \
  -d '{
    "deviceName": "صمام الطابق الثالث",
    "resourceType": "water",
    "zone": "الطابق الثالث",
    "value": 19.5,
    "simulationTime": "after_hours"
  }'
```

---

## ⚙️ متغيرات البيئة (Environment Variables)

انسخ ملف `.env.example` إلى `.env` عند الحاجة لتخصيص الإعدادات:
```env
PORT=4000
NODE_ENV=development
DB_PATH=./data/core-ai.sqlite
TELEMETRY_API_KEY=core-ai-demo-key-2026
```

---

## 🗺️ الرؤية المستقبلية (Roadmap)

- دعم ربط بروتوكولات **MQTT** و **Modbus** مباشرة لقراءة العدادات الصناعية.
- نماذج تنبؤ بالاستهلاك الشهري واكتشاف الأعطال المبكرة (Predictive Maintenance).
- دعم تعدد الفروع والمباني (Multi-Tenant & Multi-Site) مع صلاحيات المستخدمين (RBAC).
- إشعارات فورية عبر البريد الإلكتروني و WhatsApp / Slack / Teams لفرق الصيانة.

---

## 📄 الترخيص (License)

هذا المشروع مرخّص بموجب رخصة [MIT License](LICENSE).
