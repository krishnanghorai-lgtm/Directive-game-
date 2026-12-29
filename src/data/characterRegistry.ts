import { ASSETS, CAST_PORTRAITS } from '../constants/assets';
import type { Suspect } from '../types/game';

export type ReviewStatus =
  | 'APPROVED'
  | 'NEEDS REFINEMENT'
  | 'REPLACEMENT REQUIRED'
  | 'ASSET UNAVAILABLE'
  | 'LICENCE UNVERIFIED';

export interface CharacterReferenceRecord {
  refId: string;
  assetKey: string;
  labelBn: string;
  labelEn: string;
  roleArchetypeBn: string;
  gender: 'M' | 'F';
  apparentAge: string;
  source: 'user_supplied' | 'generated_original';
  filePath: string;
  fileSizeNote: string;
  licenceStatus: 'User-Supplied (Authorized)' | 'Original AI-Generated (Safe for YouTube)' | 'Unverified Third-Party / Watermark';
  suitabilityScore: number; // 0..100
  status: ReviewStatus;
  styleNoteBn: string;
  decisionBn: string;
  replacedByRefId?: string;
}

/**
 * Permanent Reference Catalogue, Licence Register & Suitability Review Report.
 * Every supplied and generated asset is transparently audited here.
 */
export const REFERENCE_CATALOGUE: CharacterReferenceRecord[] = [
  // === ACTIVE APPROVED LEAD DETECTIVE ===
  {
    refId: 'REF-001',
    assetKey: 'detectiveSanket',
    labelBn: 'সংকেত ঘোড়াই (মূল গোয়েন্দা)',
    labelEn: 'Sanket Ghorai (Lead Detective)',
    roleArchetypeBn: 'স্বাধীন অপরাধ তদন্তকারী, কলকাতা',
    gender: 'M',
    apparentAge: '27–30',
    source: 'user_supplied',
    filePath: ASSETS.detectiveSanket,
    fileSizeNote: '1672×1920 alpha PNG (~1.5 MB, lazy-loaded)',
    licenceStatus: 'User-Supplied (Authorized)',
    suitabilityScore: 96,
    status: 'APPROVED',
    styleNoteBn: 'ফটোরিয়ালিস্টিক কাটআউট, কালো ওভারকোট, চশমা, সংযত ও তীক্ষ্ণ চাহনি।',
    decisionBn: 'অপরিবর্তিত রাখা হয়েছে এবং শুধুমাত্র মূল গোয়েন্দা চরিত্রেই সংরক্ষিত।',
  },

  // === ACTIVE APPROVED ORIGINAL PHOTOREALISTIC CAST (REPLACING CARTOON/WATERMARKED REFS) ===
  {
    refId: 'REF-009',
    assetKey: 'femaleNoir',
    labelBn: 'বাঙালি নারী (নয়ার পোর্ট্রেট)',
    labelEn: 'Bengali Woman (Noir Portrait)',
    roleArchetypeBn: 'রহস্যময় নারী সন্দেহভাজন / শিল্পী / স্ত্রী',
    gender: 'F',
    apparentAge: '28–36',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.femaleNoir,
    fileSizeNote: 'JPG (~743 KB)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 91,
    status: 'APPROVED',
    styleNoteBn: 'ফটোরিয়ালিস্টিক লো-কি নয়ার আলো, স্বাভাবিক ত্বকের টেক্সচার ও গভীর দৃষ্টি।',
    decisionBn: 'অনুমোদিত ও সক্রিয়।',
  },
  {
    refId: 'REF-010',
    assetKey: 'maleYoung',
    labelBn: 'তরুণ বাঙালি পুরুষ (নয়ার)',
    labelEn: 'Young Bengali Man (Noir)',
    roleArchetypeBn: 'ব্যবসায়িক অংশীদার / ভাইপো / তরুণ সন্দেহভাজন',
    gender: 'M',
    apparentAge: '28–38',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.maleYoung,
    fileSizeNote: 'JPG (~689 KB)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 88,
    status: 'APPROVED',
    styleNoteBn: 'ফটোরিয়ালিস্টিক কলকাতা নয়ার আলো, ওয়াটারমার্কমুক্ত, সংকেতের মুখ থেকে সম্পূর্ণ আলাদা।',
    decisionBn: 'অনুমোদিত ও সক্রিয় (শুধুমাত্র সহায়ক চরিত্রে)।',
  },
  {
    refId: 'REF-011',
    assetKey: 'maleSenior',
    labelBn: 'প্রবীণ অধ্যাপক / চিকিৎসক',
    labelEn: 'Senior Professor / Doctor',
    roleArchetypeBn: 'অধ্যাপক, চিকিৎসক, আর্কাইভ রক্ষক, প্রবীণ সাক্ষী',
    gender: 'M',
    apparentAge: '56–65',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.maleSenior,
    fileSizeNote: '3:4 JPG (Generated)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 95,
    status: 'APPROVED',
    styleNoteBn: 'সাদা-কালো চুল, সূক্ষ্ম চশমা, খদ্দরের পাঞ্জাবি ও শাল; লাইব্রেরির উষ্ণ আলো।',
    decisionBn: 'REF-006 (কার্টুন) প্রতিস্থাপনে যুক্ত।',
  },
  {
    refId: 'REF-012',
    assetKey: 'maleStern',
    labelBn: 'গম্ভীর ব্যবসায়ী / পুলিশ কর্মকর্তা',
    labelEn: 'Stern Businessman / Inspector',
    roleArchetypeBn: 'ব্যবসায়ী, আইনজীবী, জমিদার, পুলিশ কর্মকর্তা',
    gender: 'M',
    apparentAge: '44–52',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.maleStern,
    fileSizeNote: '3:4 JPG (Generated)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 96,
    status: 'APPROVED',
    styleNoteBn: 'বাস্তবসম্মত গোঁফ, ব্লেজার, তীক্ষ্ণ সন্দেহজনক চাহনি, নয়ার ছায়া।',
    decisionBn: 'REF-007 (অ্যানিমে) ও REF-005 (কার্টুন) প্রতিস্থাপনে যুক্ত।',
  },
  {
    refId: 'REF-013',
    assetKey: 'maleWorking',
    labelBn: 'কর্মজীবী / নৈশ প্রহরী / কুলি',
    labelEn: 'Working-Class Witness / Guard',
    roleArchetypeBn: 'কুলি, দারোয়ান, নৌকাচালক, দোকানদার, নিরাপত্তা কর্মী, ক্লার্ক',
    gender: 'M',
    apparentAge: '38–46',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.maleWorking,
    fileSizeNote: '3:4 JPG (Generated)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 94,
    status: 'APPROVED',
    styleNoteBn: 'রাতের কলকাতার সোডিয়াম ল্যাম্প, স্বাভাবিক ত্বক, উদ্বিগ্ন দৃষ্টি।',
    decisionBn: 'REF-003 (3D কার্টুন) প্রতিস্থাপনে যুক্ত।',
  },
  {
    refId: 'REF-014',
    assetKey: 'femaleMature',
    labelBn: 'গৃহকর্ত্রী / পরিণত বাঙালি নারী',
    labelEn: 'Mature Bengali Matriarch / Wife',
    roleArchetypeBn: 'স্ত্রী, বাড়ির কর্ত্রী, দিদি, পরিণত সন্দেহভাজন',
    gender: 'F',
    apparentAge: '42–52',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.femaleMature,
    fileSizeNote: '3:4 JPG (Generated)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 95,
    status: 'APPROVED',
    styleNoteBn: 'তাঁতের শাড়ি, ছোট টিপ, ক্লান্ত অথচ দৃঢ় অভিব্যক্তি, সাবেকি বাড়ির করিডোর।',
    decisionBn: 'REF-002 (জলরঙের ছবি) প্রতিস্থাপনে যুক্ত।',
  },
  {
    refId: 'REF-015',
    assetKey: 'femaleYoung',
    labelBn: 'তরুণী গবেষক / সাংবাদিক / নার্স',
    labelEn: 'Young Researcher / Journalist',
    roleArchetypeBn: 'গবেষক ছাত্রী, সাংবাদিক, নার্স, কন্যা, নাতনি, সহকারী',
    gender: 'F',
    apparentAge: '23–30',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.femaleYoung,
    fileSizeNote: '3:4 JPG (Generated)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 94,
    status: 'APPROVED',
    styleNoteBn: 'সাধারণ সুতির কুর্তি, পনিটেইল, মেঘলা সন্ধ্যার কলকাতা বারান্দা, সংযত উদ্বেগ।',
    decisionBn: 'REF-004 (অ্যানিমে + ওয়াটারমার্ক) ও REF-008 (অ্যানিমে) প্রতিস্থাপনে যুক্ত।',
  },
  {
    refId: 'REF-016',
    assetKey: 'femaleElderly',
    labelBn: 'প্রবীণা পরিচারিকা / মূল সাক্ষী',
    labelEn: 'Elderly Caretaker / Key Witness',
    roleArchetypeBn: 'পুরোনো পরিচারিকা, প্রবীণা আত্মীয়া, ঠাকুমা, গুরুত্বপূর্ণ সাক্ষী',
    gender: 'F',
    apparentAge: '58–68',
    source: 'generated_original',
    filePath: CAST_PORTRAITS.femaleElderly,
    fileSizeNote: '3:4 JPG (Generated)',
    licenceStatus: 'Original AI-Generated (Safe for YouTube)',
    suitabilityScore: 97,
    status: 'APPROVED',
    styleNoteBn: 'লাল পাড় সাদা সুতির শাড়ি, সাদা চুলের খোঁপা, গভীর সত্যনিষ্ঠ চোখ।',
    decisionBn: 'বয়স্ক নারী চরিত্রের জন্য নতুন সংযোজন।',
  },

  // === AUDITED & REPLACED USER-SUPPLIED REFERENCES (ARCHIVED, NOT RENDERED IN-GAME) ===
  {
    refId: 'REF-002',
    assetKey: 'archived_watercolor_saree',
    labelBn: 'নীল শাড়ির জলরঙের ছবি',
    labelEn: 'Blue Saree Watercolor Illustration',
    roleArchetypeBn: 'নারী চরিত্র (আর্কাইভড)',
    gender: 'F',
    apparentAge: '26–32',
    source: 'user_supplied',
    filePath: '/assets/aistudio/ff5dece1f609e2d54e3b5e2c77e0e685_d2b40933.jpg',
    fileSizeNote: 'JPG (~122 KB)',
    licenceStatus: 'Unverified Third-Party / Watermark',
    suitabilityScore: 52,
    status: 'REPLACEMENT REQUIRED',
    styleNoteBn: 'হালকা জলরঙের ফ্যাশন ইলাস্ট্রেশন ও সাদা ব্যাকগ্রাউন্ড — ডার্ক নয়ার ক্রাইম থ্রিলারের সাথে মেলে না।',
    decisionBn: 'সক্রিয় গেম থেকে সরিয়ে REF-014 দ্বারা প্রতিস্থাপিত।',
    replacedByRefId: 'REF-014',
  },
  {
    refId: 'REF-003',
    assetKey: 'archived_cartoon_office',
    labelBn: 'নীল শার্ট 3D কার্টুন পুরুষ',
    labelEn: 'Blue Shirt 3D Cartoon Man',
    roleArchetypeBn: 'অফিস কর্মী (আর্কাইভড)',
    gender: 'M',
    apparentAge: '28–35',
    source: 'user_supplied',
    filePath: '/assets/aistudio/3a7a08ca2eee814f1ef7c069524a9312_667b8e5c.jpg',
    fileSizeNote: 'JPG (~72 KB)',
    licenceStatus: 'Unverified Third-Party / Watermark',
    suitabilityScore: 28,
    status: 'REPLACEMENT REQUIRED',
    styleNoteBn: 'পিক্সার-স্টাইল 3D কার্টুন ও হাস্যোজ্জ্বল অভিব্যক্তি — খুনের রহস্যে বাস্তবতা নষ্ট করে।',
    decisionBn: 'সক্রিয় গেম থেকে সরিয়ে REF-013 দ্বারা প্রতিস্থাপিত।',
    replacedByRefId: 'REF-013',
  },
  {
    refId: 'REF-004',
    assetKey: 'archived_anime_kurti',
    labelBn: 'সাদা কুর্তি অ্যানিমে নারী',
    labelEn: 'White Kurti Anime Woman (Watermarked)',
    roleArchetypeBn: 'তরুণী (আর্কাইভড)',
    gender: 'F',
    apparentAge: '22–26',
    source: 'user_supplied',
    filePath: '/assets/aistudio/641076c472ac0b92fd19562283eb16c6_a07868c2.jpg',
    fileSizeNote: 'JPG (~131 KB)',
    licenceStatus: 'Unverified Third-Party / Watermark',
    suitabilityScore: 34,
    status: 'LICENCE UNVERIFIED',
    styleNoteBn: 'নিচের বাম কোণে “Günelisa Ai” শিল্পীর স্বাক্ষর/ওয়াটারমার্ক রয়েছে + অ্যানিমে শৈলী।',
    decisionBn: 'কপিরাইট ঝুঁকি ও স্টাইল অমিলের কারণে REF-015 দ্বারা প্রতিস্থাপিত।',
    replacedByRefId: 'REF-015',
  },
  {
    refId: 'REF-005',
    assetKey: 'archived_cartoon_green',
    labelBn: 'সবুজ সোয়েটার 3D কার্টুন পুরুষ',
    labelEn: 'Green Sweater 3D Cartoon Man',
    roleArchetypeBn: 'ব্যবসায়ী/ম্যানেজার (আর্কাইভড)',
    gender: 'M',
    apparentAge: '30–40',
    source: 'user_supplied',
    filePath: '/assets/aistudio/8960efef2c8178eb4a246ba8bafa2513_224a7da3.jpg',
    fileSizeNote: 'JPG (~42 KB)',
    licenceStatus: 'Unverified Third-Party / Watermark',
    suitabilityScore: 26,
    status: 'REPLACEMENT REQUIRED',
    styleNoteBn: 'অতিরঞ্জিত কার্টুন চোখ ও হাসি — জেরা ও সাসপেন্স দৃশ্যে অনুপযুক্ত।',
    decisionBn: 'সক্রিয় গেম থেকে সরিয়ে REF-012 দ্বারা প্রতিস্থাপিত।',
    replacedByRefId: 'REF-012',
  },
  {
    refId: 'REF-006',
    assetKey: 'archived_cartoon_senior',
    labelBn: 'চশমা পরা প্রবীণ 3D কার্টুন',
    labelEn: 'Older Man 3D Cartoon (Watermarked)',
    roleArchetypeBn: 'প্রবীণ (আর্কাইভড)',
    gender: 'M',
    apparentAge: '50–60',
    source: 'user_supplied',
    filePath: '/assets/aistudio/fc932cd749b27fc84de968da6f5341be_fb7e63c6.jpg',
    fileSizeNote: 'JPG (~74 KB)',
    licenceStatus: 'Unverified Third-Party / Watermark',
    suitabilityScore: 24,
    status: 'REPLACEMENT REQUIRED',
    styleNoteBn: 'কার্টুন শৈলী, বাঙালি চেহারার সাথে অমিল ও নিচে ডান কোণে ওয়াটারমার্ক।',
    decisionBn: 'সক্রিয় গেম থেকে সরিয়ে REF-011 দ্বারা প্রতিস্থাপিত।',
    replacedByRefId: 'REF-011',
  },
  {
    refId: 'REF-007',
    assetKey: 'archived_anime_polo',
    labelBn: 'পোলো শার্ট অ্যানিমে পুরুষ',
    labelEn: 'Striped Polo Anime Man',
    roleArchetypeBn: 'গম্ভীর পুরুষ (আর্কাইভড)',
    gender: 'M',
    apparentAge: '40–48',
    source: 'user_supplied',
    filePath: '/assets/aistudio/7fd0defaa5a36a489e754762382fd9c1_a419dab7.jpg',
    fileSizeNote: 'JPG (~90 KB)',
    licenceStatus: 'Unverified Third-Party / Watermark',
    suitabilityScore: 62,
    status: 'NEEDS REFINEMENT',
    styleNoteBn: 'অভিব্যক্তি ভালো হলেও এটি 2D অ্যানিমে শৈলী, তাই ফটোরিয়ালিস্টিক নয়ার ছবির সাথে অসামঞ্জস্যপূর্ণ।',
    decisionBn: 'দৃশ্যগত সামঞ্জস্যের জন্য ফটোরিয়ালিস্টিক REF-012 দ্বারা প্রতিস্থাপিত।',
    replacedByRefId: 'REF-012',
  },
  {
    refId: 'REF-008',
    assetKey: 'archived_anime_overalls',
    labelBn: 'ডেনিম ওভারঅল অ্যানিমে তরুণী',
    labelEn: 'Denim Overalls Anime Girl',
    roleArchetypeBn: 'তরুণী (আর্কাইভড)',
    gender: 'F',
    apparentAge: '18–24',
    source: 'user_supplied',
    filePath: '/assets/aistudio/7ff149e12eab2705922f6456ed422b64_ac2713b9.jpg',
    fileSizeNote: 'JPG (~70 KB)',
    licenceStatus: 'Unverified Third-Party / Watermark',
    suitabilityScore: 32,
    status: 'REPLACEMENT REQUIRED',
    styleNoteBn: 'অ্যানিমে স্টাইল ও উজ্জ্বল দিনের উদ্যান পটভূমি — রাতের বাংলা থ্রিলারে বেমানান।',
    decisionBn: 'সক্রিয় গেম থেকে সরিয়ে REF-015 দ্বারা প্রতিস্থাপিত।',
    replacedByRefId: 'REF-015',
  },
];

const ACTIVE_BY_KEY: Record<string, CharacterReferenceRecord> = {};
for (const r of REFERENCE_CATALOGUE) {
  if (r.status === 'APPROVED') {
    ACTIVE_BY_KEY[r.assetKey] = r;
  }
}

function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministically assigns an APPROVED, photorealistic, gender/age/role-compatible
 * portrait asset to every suspect or witness across all 100 cases.
 * Never assigns Detective Sanket Ghorai's portrait or any archived cartoon/watermarked image.
 */
export function selectCharacterAsset(suspect: Suspect): CharacterReferenceRecord {
  const role = suspect.roleBn;
  const h = hashId(`${suspect.id}-${suspect.nameBn}`);

  if (suspect.gender === 'F') {
    if (suspect.age >= 55 || /পরিচারিকা|ঠাকুমা|প্রবীণ|বৃদ্ধ|মাসি|পিসি/.test(role)) {
      return ACTIVE_BY_KEY.femaleElderly;
    }
    if (suspect.age >= 37 || /স্ত্রী|কর্ত্রী|মা|গৃহিণী|দিদি|রানী|মালকিন|জমিদার/.test(role)) {
      return ACTIVE_BY_KEY.femaleMature;
    }
    if (/ছাত্রী|গবেষক|সাংবাদিক|নার্স|কন্যা|নাতনি|সহকারী|শিক্ষানবিশ|শিষ্য/.test(role)) {
      return ACTIVE_BY_KEY.femaleYoung;
    }
    return h % 2 === 0 ? ACTIVE_BY_KEY.femaleNoir : ACTIVE_BY_KEY.femaleYoung;
  }

  // Male roles
  if (suspect.age >= 52 || /অধ্যাপক|প্রফেসর|চিকিৎসক|ডাক্তার|আর্কাইভ|প্রবীণ|সিনিয়র|পিত|বাবা|দাদু/.test(role)) {
    return ACTIVE_BY_KEY.maleSenior;
  }
  if (/ব্যবসায়ী|জমিদার|আইনজীবী|প্রকাশক|পুলিশ|কর্মকর্তা|পরিচালক|মালিক|সিন্ডিকেট|ম্যানেজার/.test(role)) {
    return h % 3 === 0 ? ACTIVE_BY_KEY.maleYoung : ACTIVE_BY_KEY.maleStern;
  }
  if (/কুলি|দারোয়ান|নৌকাচালক|নিরাপত্তা|দোকানদার|হিসাব|ক্লার্ক|প্রতিবেশী|কেয়ারটেকার|তথ্যদাতা/.test(role)) {
    return ACTIVE_BY_KEY.maleWorking;
  }
  return h % 2 === 0 ? ACTIVE_BY_KEY.maleYoung : ACTIVE_BY_KEY.maleStern;
}

export function getCharacterAuditStats() {
  const approved = REFERENCE_CATALOGUE.filter((r) => r.status === 'APPROVED').length;
  const replaced = REFERENCE_CATALOGUE.filter((r) => r.status === 'REPLACEMENT REQUIRED').length;
  const needsRefinement = REFERENCE_CATALOGUE.filter((r) => r.status === 'NEEDS REFINEMENT').length;
  const licenceUnverified = REFERENCE_CATALOGUE.filter((r) => r.status === 'LICENCE UNVERIFIED').length;
  return {
    totalInspected: REFERENCE_CATALOGUE.length,
    approved,
    replaced,
    needsRefinement,
    licenceUnverified,
  };
}
