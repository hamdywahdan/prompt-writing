# ✦ PromptForge — منشئ البرومبت الاحترافي
**تم الإنشاء بواسطة حمدي وهدان · β Beta**

---

## 🚀 خطوات الرفع الكاملة (مجاني 100%)

### الأدوات المطلوبة:
- حساب Google (عندك بالفعل)
- حساب GitHub: https://github.com — مجاني
- حساب Firebase: https://firebase.google.com — مجاني
- حساب Vercel: https://vercel.com — مجاني
- حساب Anthropic: https://console.anthropic.com — مجاني (مع رصيد ابتدائي)

---

## الخطوة 1 — إعداد Firebase (قاعدة البيانات + اللوجين)

1. روح على https://console.firebase.google.com
2. اضغط **"Create a project"** وسمّي المشروع مثلاً `prompt-forge`
3. ابعد عن Google Analytics (مش ضروري) → **Continue**

### تفعيل Google Login:
4. من القايمة الجانبية → **Build** → **Authentication**
5. اضغط **"Get started"**
6. اختار **Google** → فعّله → حط اسم المشروع + إيميلك → **Save**

### إنشاء قاعدة البيانات:
7. من القايمة → **Build** → **Firestore Database**
8. اضغط **"Create database"**
9. اختار **"Start in test mode"** → **Next** → اختار أقرب region (مثلاً `europe-west1`) → **Enable**

### الحصول على بيانات المشروع:
10. اضغط على **أيقونة الترس ⚙** بجانب "Project Overview"
11. اختار **Project settings**
12. نزّل لتحت لـ **"Your apps"** → اضغط على **أيقونة `</>`** (Web)
13. سمّي الـ app وسجّله
14. **هتشوف كود `firebaseConfig`** — انسخ القيم دي:
```
apiKey: "..."
authDomain: "..."
projectId: "..."
storageBucket: "..."
messagingSenderId: "..."
appId: "..."
```

---

## الخطوة 2 — إعداد الـ Project على جهازك

1. **حمّل Node.js** من https://nodejs.org (النسخة LTS)
2. افتح الـ Terminal أو Command Prompt
3. روح للمجلد اللي فيه الملفات:
```bash
cd path/to/prompt-forge
```
4. عمل ملف `.env.local` وحط فيه بياناتك:
```
VITE_FIREBASE_API_KEY=ضع-قيمة-apiKey-هنا
VITE_FIREBASE_AUTH_DOMAIN=ضع-قيمة-authDomain-هنا
VITE_FIREBASE_PROJECT_ID=ضع-قيمة-projectId-هنا
VITE_FIREBASE_STORAGE_BUCKET=ضع-قيمة-storageBucket-هنا
VITE_FIREBASE_MESSAGING_SENDER_ID=ضع-قيمة-messagingSenderId-هنا
VITE_FIREBASE_APP_ID=ضع-قيمة-appId-هنا
```
5. تثبيت الـ packages:
```bash
npm install
```
6. تشغيل محلي للتجربة:
```bash
npm run dev
```
افتح المتصفح على `http://localhost:5173`

---

## الخطوة 3 — رفع على GitHub

1. روح على https://github.com → اعمل حساب لو مش عندك
2. اضغط **"New repository"** → سمّيه `prompt-forge` → **Public** → **Create**
3. حمّل **GitHub Desktop** من https://desktop.github.com
4. اختار **"Add an Existing Repository from your Hard Drive"**
5. اختار مجلد `prompt-forge`
6. اضغط **"Publish repository"**

---

## الخطوة 4 — رفع على Vercel (النشر الفعلي)

1. روح على https://vercel.com → سجّل دخولك بـ GitHub
2. اضغط **"Add New Project"**
3. اختار الـ repo `prompt-forge`
4. قبل ما تضغط Deploy → اضغط **"Environment Variables"** وحط الـ 6 متغيرات بتاعت Firebase (نفس اللي في `.env.local`)
5. اضغط **Deploy** ✅

بعد دقايق هتاخد رابط زي:
```
https://prompt-forge.vercel.app
```
شاركه مع أي حد وخلاص! 🎉

---

## الخطوة 5 — إضافة الـ Domain المصرح به في Firebase

بعد ما تاخد رابط Vercel:
1. ارجع لـ Firebase Console → **Authentication** → **Settings**
2. تبويب **"Authorized domains"**
3. اضغط **"Add domain"** وحط رابط Vercel بتاعك (بدون `https://`)
```
prompt-forge.vercel.app
```
4. Save — وخلاص الـ Google Login هيشتغل ✅

---

## ❓ أسئلة شائعة

**هل هو مجاني فعلاً؟**
- ✅ Vercel: مجاني للمشاريع الشخصية
- ✅ Firebase: مجاني لـ 50,000 قراءة + 20,000 كتابة في اليوم (أكتر من كافي)
- ⚠️ Anthropic API: كل مستخدم بيستخدم Key بتاعه هو — أنت مش بتدفع عن حد

**كام مستخدم يقدر يستخدمه؟**
- Vercel: Unlimited زوار
- Firebase Free: يستحمل راحة حتى ~500 مستخدم نشط يومياً

**هل الهيستوري خاص لكل مستخدم؟**
- ✅ نعم — كل مستخدم عنده Collection خاصة بـ UID بتاعه في Firestore
- مفيش مستخدم يشوف هيستوري التاني

---

## 🗂 هيكل المشروع

```
prompt-forge/
├── index.html
├── package.json
├── vite.config.js
├── .env.local          ← لا ترفعه على GitHub أبداً
├── .env.example        ← مثال للمتغيرات
├── .gitignore
└── src/
    ├── main.jsx
    ├── App.jsx          ← الكود الرئيسي
    └── firebase.js      ← إعداد Firebase
```

---

*PromptForge β — حمدي وهدان · 2025*
