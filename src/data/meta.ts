import type { Achievement, Chapter, ExpressionState } from '../types/game';

export const DETECTIVE_PROFILE = {
  nameBn: 'সংকেত ঘোড়াই',
  nameEn: 'Sanket Ghorai',
  age: 29,
  professionBn: 'স্বাধীন অপরাধ তদন্তকারী',
  locationBn: 'কলকাতা, পশ্চিমবঙ্গ',
  officeBn: 'কলেজ স্ট্রিটের পুরোনো দোতলা চেম্বার, উত্তর কলকাতা',
  bioBn:
    'কলকাতা পুলিশের প্রাক্তন ফরেনসিক বিশ্লেষক। একটি অমীমাংসিত মামলার পর স্বাধীন তদন্তকারী হিসেবে কাজ শুরু করেন। যুক্তি, নীরব পর্যবেক্ষণ এবং মানুষের সূক্ষ্ম অভিব্যক্তি পড়ার অসাধারণ দক্ষতাই সংকেতের প্রধান অস্ত্র। আবেগ নিয়ন্ত্রণে রেখে তিনি প্রতিটি মিথ্যার অন্তরাল থেকে সত্য খুঁজে বের করেন।',
  traitsBn: ['তীক্ষ্ণ পর্যবেক্ষক', 'যুক্তিবাদী', 'সংযত', 'নাছোড়বান্দা', 'মানুষের মন পাঠক'],
  toolsBn: [
    'ব্যক্তিগত তদন্ত কার্যালয়',
    'প্রমাণের বোর্ড',
    'গোয়েন্দার ডায়েরি',
    'এনক্রিপ্টেড স্মার্টফোন',
    'ফরেনসিক প্রমাণ কিট',
    'সন্দেহভাজন ডেটাবেস',
  ],
};

export interface DetectiveRank {
  level: number;
  titleBn: string;
  titleEn: string;
  minPoints: number;
}

export const DETECTIVE_RANKS: DetectiveRank[] = [
  { level: 1, titleBn: 'শিক্ষানবিশ', titleEn: 'Apprentice', minPoints: 0 },
  { level: 2, titleBn: 'পর্যবেক্ষক', titleEn: 'Observer', minPoints: 400 },
  { level: 3, titleBn: 'অনুসন্ধানকারী', titleEn: 'Investigator', minPoints: 1200 },
  { level: 4, titleBn: 'দক্ষ গোয়েন্দা', titleEn: 'Skilled Detective', minPoints: 2600 },
  { level: 5, titleBn: 'প্রধান তদন্তকারী', titleEn: 'Chief Investigator', minPoints: 5000 },
  { level: 6, titleBn: 'কিংবদন্তি গোয়েন্দা', titleEn: 'Legendary Detective', minPoints: 9000 },
];

export const CHAPTERS: Chapter[] = [
  {
    id: 1,
    titleBn: 'কলকাতার অন্ধকার রহস্য',
    titleEn: 'Dark Secrets of Kolkata',
    subtitleBn: 'বৃষ্টিভেজা ট্রামলাইন, বন্ধ স্টাডি ও শহরের অলিগলিতে লুকিয়ে থাকা প্রথম পাঁচটি বড় রহস্য।',
    locationBn: 'হাওড়া, উত্তর ও দক্ষিণ কলকাতা',
    backdrop: 'heroKolkataNoir',
    requiredSolved: 0,
  },
  {
    id: 2,
    titleBn: 'নিখোঁজ মানুষের ডায়েরি',
    titleEn: 'Diary of the Missing',
    subtitleBn: 'হঠাৎ হারিয়ে যাওয়া মানুষদের ফেলে যাওয়া ডায়েরি, চিঠি আর অদ্ভুত সূত্র।',
    locationBn: 'কলেজ স্ট্রিট, শিয়ালদহ, যাদবপুর',
    backdrop: 'sceneHowrah',
    requiredSolved: 2,
  },
  {
    id: 3,
    titleBn: 'জমিদার বাড়ির অভিশাপ',
    titleEn: 'Curse of the Zamindar House',
    subtitleBn: 'শতবর্ষ পুরোনো রাজবাড়ি, উত্তরাধিকারের দ্বন্দ্ব ও পারিবারিক পাপের ইতিহাস।',
    locationBn: 'মুর্শিদাবাদ, বিষ্ণুপুর, বর্ধমান',
    backdrop: 'sceneStudy',
    requiredSolved: 4,
  },
  {
    id: 4,
    titleBn: 'শেষ ফোনকল',
    titleEn: 'The Final Phone Call',
    subtitleBn: 'মধ্যরাতের অসম্পূর্ণ কল, ভয়েস রেকর্ড এবং ডিজিটাল প্রতারণার জাল।',
    locationBn: 'সল্টলেক, পার্ক স্ট্রিট, নিউ টাউন',
    backdrop: 'heroKolkataNoir',
    requiredSolved: 6,
  },
  {
    id: 5,
    titleBn: 'নদীর ধারে রহস্য',
    titleEn: 'Mystery by the River',
    subtitleBn: 'হুগলির ঘাট, ভাঙা নৌকা ও কুয়াশায় ঢাকা রাতের নিঃশব্দ সাক্ষী।',
    locationBn: 'হুগলি ঘাট, প্রিন্সেপ ঘাট, বাগবাজার',
    backdrop: 'sceneGhat',
    requiredSolved: 8,
  },
  {
    id: 6,
    titleBn: 'মুখোশের আড়ালে',
    titleEn: 'Behind the Mask',
    subtitleBn: 'থিয়েটার, শিল্পজগৎ ও দ্বৈত পরিচয়ের ভান করে বেঁচে থাকা মানুষদের গল্প।',
    locationBn: 'রবীন্দ্র সদন, বেহালা, টালিগঞ্জ',
    backdrop: 'sceneStudy',
    requiredSolved: 10,
  },
  {
    id: 7,
    titleBn: 'হাসপাতালের গোপন ফাইল',
    titleEn: 'Secret Hospital Files',
    subtitleBn: 'চিকিৎসা নথির হেরফের, নিখোঁজ রোগী এবং বন্ধ ওয়ার্ডের অন্ধকার।',
    locationBn: 'পার্ক সার্কাস, শম্ভুনাথ, দুর্গাপুর',
    backdrop: 'sceneHowrah',
    requiredSolved: 12,
  },
  {
    id: 8,
    titleBn: 'রাজনৈতিক ষড়যন্ত্র',
    titleEn: 'Political Conspiracy',
    subtitleBn: 'ক্ষমতার লড়াই, ব্ল্যাকমেইল ফাইল এবং শহরের আড়ালে চলা গোপন চুক্তি।',
    locationBn: 'ডালহৌসি, আলিপুর, হাওড়া',
    backdrop: 'heroKolkataNoir',
    requiredSolved: 15,
  },
  {
    id: 9,
    titleBn: 'অতীতের অসমাপ্ত খুন',
    titleEn: 'Unfinished Murders of the Past',
    subtitleBn: 'দশক পুরোনো কোল্ড কেস, যেগুলো সময়ের ধুলোর নিচে চাপা পড়েনি।',
    locationBn: 'আসানসোল, শিলিগুড়ি, দার্জিলিং',
    backdrop: 'sceneGhat',
    requiredSolved: 18,
  },
  {
    id: 10,
    titleBn: 'শেষ সাক্ষী',
    titleEn: 'The Final Witness',
    subtitleBn: 'সংকেত ঘোড়াইয়ের অতীতের সাথে যুক্ত সবচেয়ে কঠিন দশটি অন্তিম তদন্ত।',
    locationBn: 'কলকাতা ও পশ্চিমবঙ্গের বিভিন্ন প্রান্ত',
    backdrop: 'heroKolkataNoir',
    requiredSolved: 22,
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_case',
    titleBn: 'প্রথম সত্য',
    titleEn: 'First Truth',
    descriptionBn: 'আপনার প্রথম মামলা সফলভাবে সমাধান করেছেন।',
    requirementBn: '১টি কেস সমাধান করুন',
    points: 100,
  },
  {
    id: 'five_cases',
    titleBn: 'কলকাতার প্রহরী',
    titleEn: 'Guardian of Kolkata',
    descriptionBn: 'প্রথম পাঁচটি মূল তদন্ত সম্পন্ন করেছেন।',
    requirementBn: '৫টি কেস সমাধান করুন',
    points: 250,
  },
  {
    id: 'ten_cases',
    titleBn: 'অধ্যায়ের সমাপ্তি',
    titleEn: 'Chapter Closed',
    descriptionBn: 'দশটি জটিল রহস্যের জট খুলেছেন।',
    requirementBn: '১০টি কেস সমাধান করুন',
    points: 400,
  },
  {
    id: 'sharp_eye',
    titleBn: 'তীক্ষ্ণ দৃষ্টি',
    titleEn: 'Sharp Eye',
    descriptionBn: 'কোনো ইঙ্গিত না নিয়ে একটি কেস ৫ তারকায় সমাধান করেছেন।',
    requirementBn: 'ইঙ্গিত ছাড়া ৫-তারকা রেটিং',
    points: 200,
  },
  {
    id: 'lie_detector',
    titleBn: 'মিথ্যাভেদী',
    titleEn: 'Lie Detector',
    descriptionBn: 'জেরা করার সময় প্রমাণ দেখিয়ে সন্দেহভাজনের অসঙ্গতি ধরে ফেলেছেন।',
    requirementBn: '৩টি অসঙ্গতি উদ্ঘাটন করুন',
    points: 180,
  },
  {
    id: 'board_architect',
    titleBn: 'সূত্রের কারিগর',
    titleEn: 'Architect of Clues',
    descriptionBn: 'প্রমাণের বোর্ডে ৫টি সূত্র সংযুক্ত করেছেন।',
    requirementBn: 'বোর্ডে ৫টি সংযোগ তৈরি করুন',
    points: 150,
  },
  {
    id: 'forensic_expert',
    titleBn: 'ফরেনসিক দক্ষতা',
    titleEn: 'Forensic Mastery',
    descriptionBn: '২৫টি প্রমাণ সংগ্রহ বা নথিভুক্ত করেছেন।',
    requirementBn: '২৫টি প্রমাণ সংগ্রহ করুন',
    points: 220,
  },
  {
    id: 'no_mistake',
    titleBn: 'নিখুঁত যুক্তি',
    titleEn: 'Flawless Logic',
    descriptionBn: 'কোনো ভুল সিদ্ধান্ত ছাড়াই একটি মামলার রায় দিয়েছেন।',
    requirementBn: 'ভুল ছাড়া ৩টি কেস সমাধান',
    points: 300,
  },
  {
    id: 'master_mind',
    titleBn: 'প্রধান তদন্তকারী',
    titleEn: 'Master Mind',
    descriptionBn: '২৫টি মামলা সমাধান করে অভিজ্ঞ গোয়েন্দা হিসেবে নিজেকে প্রমাণ করেছেন।',
    requirementBn: '২৫টি কেস সমাধান করুন',
    points: 600,
  },
  {
    id: 'legend_of_bengal',
    titleBn: 'বাংলার কিংবদন্তি',
    titleEn: 'Legend of Bengal',
    descriptionBn: '৫০টি মামলা সমাধান করেছেন। আপনার নাম কলকাতার পুলিশ ফাইলে লেখা থাকবে।',
    requirementBn: '৫০টি কেস সমাধান করুন',
    points: 1000,
  },
];

export const EXPRESSION_META: Record<
  ExpressionState,
  { labelBn: string; labelEn: string; filter: string; accent: string; motion: string; pulseRate: string }
> = {
  neutral: {
    labelBn: 'স্বাভাবিক',
    labelEn: 'Neutral',
    filter: 'brightness(0.95) contrast(1.04) saturate(0.92)',
    accent: '#9ca3af',
    motion: 'animate-breathe',
    pulseRate: '72 bpm',
  },
  happy: {
    labelBn: 'প্রসন্ন',
    labelEn: 'Calm / Pleased',
    filter: 'brightness(1.04) contrast(1.02) saturate(1.05)',
    accent: '#b59352',
    motion: 'animate-breathe',
    pulseRate: '76 bpm',
  },
  nervous: {
    labelBn: 'অস্থির',
    labelEn: 'Nervous',
    filter: 'brightness(0.9) contrast(1.1) saturate(0.82)',
    accent: '#d97706',
    motion: 'animate-nervous',
    pulseRate: '98 bpm',
  },
  angry: {
    labelBn: 'ক্ষুব্ধ',
    labelEn: 'Angry',
    filter: 'brightness(0.92) contrast(1.18) saturate(1.12) sepia(0.12)',
    accent: '#b91c1c',
    motion: 'animate-nervous',
    pulseRate: '112 bpm',
  },
  sad: {
    labelBn: 'বিমর্ষ',
    labelEn: 'Sad',
    filter: 'brightness(0.82) contrast(1.02) saturate(0.65)',
    accent: '#64748b',
    motion: 'animate-breathe',
    pulseRate: '68 bpm',
  },
  crying: {
    labelBn: 'অশ্রুসিক্ত',
    labelEn: 'Tearful',
    filter: 'brightness(0.8) contrast(1.08) saturate(0.55)',
    accent: '#60a5fa',
    motion: 'animate-nervous',
    pulseRate: '104 bpm',
  },
  shocked: {
    labelBn: 'স্তম্ভিত',
    labelEn: 'Shocked',
    filter: 'brightness(1.05) contrast(1.2) saturate(0.75)',
    accent: '#dc2626',
    motion: 'animate-shock',
    pulseRate: '124 bpm',
  },
  suspicious: {
    labelBn: 'সন্দিহান',
    labelEn: 'Suspicious',
    filter: 'brightness(0.86) contrast(1.14) saturate(0.8)',
    accent: '#ca8a04',
    motion: 'animate-breathe',
    pulseRate: '84 bpm',
  },
  fearful: {
    labelBn: 'ভীত',
    labelEn: 'Fearful',
    filter: 'brightness(0.84) contrast(1.12) saturate(0.62)',
    accent: '#ea580c',
    motion: 'animate-nervous',
    pulseRate: '118 bpm',
  },
  evasive: {
    labelBn: 'এড়িয়ে যাচ্ছে',
    labelEn: 'Evasive',
    filter: 'brightness(0.88) contrast(1.08) saturate(0.74)',
    accent: '#eab308',
    motion: 'animate-nervous',
    pulseRate: '95 bpm',
  },
  confused: {
    labelBn: 'বিভ্রান্ত',
    labelEn: 'Confused',
    filter: 'brightness(0.92) contrast(1.05) saturate(0.85)',
    accent: '#a3a3a3',
    motion: 'animate-breathe',
    pulseRate: '86 bpm',
  },
  broken: {
    labelBn: 'ভেঙে পড়া',
    labelEn: 'Emotionally Broken',
    filter: 'brightness(0.72) contrast(1.16) saturate(0.45)',
    accent: '#991b1b',
    motion: 'animate-nervous',
    pulseRate: '108 bpm',
  },
};

export function getRankByPoints(points: number): DetectiveRank {
  let current = DETECTIVE_RANKS[0];
  for (const rank of DETECTIVE_RANKS) {
    if (points >= rank.minPoints) current = rank;
  }
  return current;
}

export function getNextRank(points: number): DetectiveRank | null {
  for (const rank of DETECTIVE_RANKS) {
    if (points < rank.minPoints) return rank;
  }
  return null;
}

export function toBengaliDigits(num: number | string): string {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}
