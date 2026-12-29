# অন্তরালে – The Bengali Detective Files (Android APK & Architecture Guide)

## ১. প্রোজেক্ট ফোল্ডার কাঠামো

```
/
├── capacitor.config.ts          # Capacitor Android কনফিগারেশন
├── index.html                   # বাংলা মেটাডেটা, Google Fonts, PWA ট্যাগ
├── public/
│   ├── icon.svg                 # ব্র্যান্ড ভেক্টর আইকন
│   ├── pwa-192x192.png          # Android / PWA আইকন
│   ├── pwa-512x512.png          # Android স্প্ল্যাশ ও স্টোর আইকন
│   ├── pwa-maskable-512x512.png # Maskable সেফ-জোন আইকন
│   └── apple-touch-icon.png     # iOS Safari আইকন (180x180)
└── src/
    ├── App.tsx                  # মূল স্টেট মেশিন, অটোসেভ ও অফলাইন স্ট্যাটাস
    ├── index.css                # ডার্ক গোয়েন্দা থিম ও বাংলা টাইপোগ্রাফি
    ├── constants/assets.ts      # সিনেম্যাটিক ইমেজ পাথ রেজিস্ট্রি
    ├── types/game.ts            # সম্পূর্ণ TypeScript টাইপ ডেফিনিশন
    ├── data/
    │   ├── meta.ts              # ১০টি অধ্যায়, ৬টি পদবি, ১০টি অর্জন, অভিব্যক্তি মেটা
    │   └── cases/
    │       ├── handcrafted.ts   # প্রথম ৫টি পূর্ণাঙ্গ কেস (CASE 001–005)
    │       ├── catalog.ts       # আরও ৯৫টি স্বতন্ত্র কেস (CASE 006–100)
    │       └── index.ts         # সমন্বিত কেস ডেটাবেস ও আনলক লজিক
    ├── utils/
    │   ├── audio.ts             # Web Audio বৃষ্টি/সাসপেন্স/SFX ও বাংলা TTS ফলব্যাক
    │   └── storage.ts           # IndexedDB + localStorage অটোসেভ পার্সিস্টেন্স
    ├── hooks/
    │   ├── usePWAInstall.ts     # ইন-অ্যাপ PWA ইনস্টল প্রম্পট
    │   └── useOnlineStatus.ts   # অফলাইন ডিটেকশন
    └── components/
        ├── AtmosphereCanvas.tsx      # ৬০fps বৃষ্টি ও কুয়াশা ক্যানভাস ওভারলে
        ├── SuspectPortrait.tsx       # বাস্তবসম্মত পোর্ট্রেট ও মাইক্রো-এক্সপ্রেশন
        ├── TitleScreen.tsx           # মূল মেনু (৭টি বাটনসহ)
        ├── CaseFilesScreen.tsx       # ১০ অধ্যায় ও ১০০ কেস আর্কাইভ
        ├── InvestigationWorkspace.tsx# ঘটনাস্থল, জেরা, বোর্ড, ডায়েরি, চূড়ান্ত রায়
        └── SecondaryScreens.tsx      # ডায়েরি, গ্লোবাল বোর্ড, অর্জন, সেটিংস, সম্পর্কে
```

## ২. Capacitor দিয়ে Android APK তৈরি করার ধাপ

1. **ডিপেন্ডেন্সি ইনস্টল ও প্রোডাকশন বিল্ড:**
   ```bash
   npm install
   npm run build
   ```
2. **Capacitor ও Android প্ল্যাটফর্ম যুক্ত করুন:**
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap sync android
   ```
3. **Debug APK তৈরি (Android Studio):**
   ```bash
   npx cap open android
   ```
   Android Studio চালু হলে মেনু থেকে **Build → Build Bundle(s) / APK(s) → Build APK(s)** নির্বাচন করুন।
   APK তৈরি হবে: `android/app/build/outputs/apk/debug/app-debug.apk`।

4. **Signed Release APK তৈরি:**
   - **Build → Generate Signed Bundle / APK...** নির্বাচন করুন।
   - **APK** বেছে নিয়ে একটি নতুন Keystore তৈরি করুন ও নিরাপদ পাসওয়ার্ড দিন।
   - **release** ভ্যারিয়েন্ট সিলেক্ট করে বিল্ড শেষ করুন।

5. **CLI দিয়ে সরাসরি Debug APK (বিকল্প):**
   ```bash
   cd android && ./gradlew assembleDebug
   ```

## ৩. APK টেস্টিং চেকলিস্ট

- ছোট স্ক্রিনে (৩৬০×৬৪০px) বাংলা ফন্ট স্পষ্টভাবে পড়া যাচ্ছে কিনা যাচাই করুন।
- ইন্টারনেট বন্ধ করে অ্যাপ পুনরায় খুলে দেখুন যে অফলাইন মোড ও অটোসেভ ঠিকমতো কাজ করছে।
- `CASE 001` থেকে `CASE 005` পর্যন্ত ফরেনসিক লেন্স, জেরায় প্রমাণ উপস্থাপন, প্রমাণের বোর্ড ও চূড়ান্ত রায় পরীক্ষা করুন।
- প্রয়োজনীয় প্রমাণ সংগ্রহ না করে চূড়ান্ত রায় জমা দেওয়া যাচ্ছে না—তা নিশ্চিত করুন।
- ভলিউম/মিউট এবং বাংলা ভয়েস ন্যারেশন (TTS) Android ডিভাইসে পরীক্ষা করুন।
