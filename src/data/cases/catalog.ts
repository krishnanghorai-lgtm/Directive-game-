import type { CaseCategory, CaseDifficulty, DetectiveCase, ExpressionState } from '../../types/game';

interface CaseBlueprint {
  number: number;
  chapterId: number;
  titleBn: string;
  titleEn: string;
  category: CaseCategory;
  difficulty: CaseDifficulty;
  locationBn: string;
  dateBn: string;
  backdrop: 'heroKolkataNoir' | 'sceneHowrah' | 'sceneStudy' | 'sceneGhat';
  weatherEffect: 'rain' | 'fog' | 'drizzle' | 'calm';
  victimBn: string;
  hookBn: string;
  culpritName: string;
  culpritRole: string;
  motiveBn: string;
  keyClueBn: string;
  keyClueNoteBn: string;
  secondClueBn: string;
  witnessName: string;
  witnessRole: string;
}

const BLUEPRINTS: CaseBlueprint[] = [
  // Chapter 1: কলকাতার অন্ধকার রহস্য (Cases 006 - 010)
  {
    number: 6, chapterId: 1, titleBn: 'ট্রাম ডিপোর ছায়া', titleEn: 'Shadow of the Tram Depot', category: 'চুরি', difficulty: 'মধ্যম',
    locationBn: 'বেলগাছিয়া ট্রাম ডিপো', dateBn: '১১ অক্টোবর, রাত ১২:২০', backdrop: 'heroKolkataNoir', weatherEffect: 'rain',
    victimBn: 'সন্তোষ কর্মকার (৪৯), ডিপো সুপারভাইজার', hookBn: 'পুরোনো ব্রিটিশ আমলের পিতলের ঘড়ি ও টিকিট রেজিস্টার রাতারাতি উধাও হয়ে গেছে।',
    culpritName: 'গৌতম সাহা', culpritRole: 'অবসরপ্রাপ্ত কেরানি', motiveBn: 'পেনশন বিরোধের জেরে পুরোনো হিসাবের খাতা নষ্ট করা।',
    keyClueBn: 'ভেজা গ্রিজ-লাগা চাবি', keyClueNoteBn: 'তালা ভাঙা হয়নি; ডুপ্লিকেট চাবিতে ইঞ্জিনের তেল লেগে আছে।', secondClueBn: 'কাটা ফায়ার অ্যালার্ম তার',
    witnessName: 'মাধবী সেন', witnessRole: 'রাতের হিসাবরক্ষক'
  },
  {
    number: 7, chapterId: 1, titleBn: 'পার্ক স্ট্রিটের নিঃশব্দ পিয়ানো', titleEn: 'The Silent Piano of Park Street', category: 'ব্ল্যাকমেইল', difficulty: 'কঠিন',
    locationBn: 'পার্ক স্ট্রিট, পুরোনো জ্যাজ ক্লাব', dateBn: '১৪ অক্টোবর, রাত ০১:১০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'রজত চ্যাটার্জি (৫৪), পিয়ানোবাদক', hookBn: 'কনসার্ট শুরুর আগে পিয়ানোর ঢাকনায় পাওয়া গেল একটি অজানা রেকর্ডিং টেপ।',
    culpritName: 'বিক্রমাদিত্য রায়', culpritRole: 'ক্লাব ম্যানেজার', motiveBn: 'পুরোনো ঋণের নথি ধামাচাপা দিতে শিল্পীকে চাপে রাখা।',
    keyClueBn: 'ফাঁকা ক্যাসেট খাপ', keyClueNoteBn: 'খাপের ওপর ম্যানেজারের বিশেষ কলমের নীল কালি লেগে আছে।', secondClueBn: 'ভাঙা পিয়ানো কী',
    witnessName: 'সোহিনী বসু', witnessRole: 'গায়িকা'
  },
  {
    number: 8, chapterId: 1, titleBn: 'শিয়ালদহ লকার নম্বর ৪৪', titleEn: 'Sealdah Locker No. 44', category: 'প্রতারণা', difficulty: 'মধ্যম',
    locationBn: 'শিয়ালদহ স্টেশন, ক্লোক রুম', dateBn: '১৯ অক্টোবর, সন্ধ্যা ০৬:৪৫', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'সুব্রত পাল (৪১), স্বর্ণব্যবসায়ী', hookBn: 'লকারের ভেতর গয়নার বদলে পাওয়া গেল পুরোনো খবরের কাগজে মোড়া পাথর।',
    culpritName: 'নরেশ মিত্র', culpritRole: 'ক্লোক রুম সহকারী', motiveBn: 'রসিদের নম্বর পাল্টে আসল ব্যাগ সরিয়ে নেওয়া।',
    keyClueBn: 'ডবল-স্ট্যাম্প রসিদ', keyClueNoteBn: 'রসিদের তারিখ ঘষে বদলানো হয়েছে।', secondClueBn: 'ভাঙা সিলগালা টুকরো',
    witnessName: 'দীপঙ্কর ঘোষ', witnessRole: 'স্টেশন মাস্টার'
  },
  {
    number: 9, chapterId: 1, titleBn: 'বৌবাজারের নকল হীরে', titleEn: 'The Forged Diamond of Bowbazar', category: 'প্রতারণা', difficulty: 'কঠিন',
    locationBn: 'বৌবাজার, শতাব্দীপ্রাচীন গয়নার দোকান', dateBn: '২৪ অক্টোবর, রাত ০৮:১৫', backdrop: 'sceneStudy', weatherEffect: 'drizzle',
    victimBn: 'প্রদীপ দত্ত (৬০), জহুরি', hookBn: 'নিলামের ঠিক আগে বোঝা গেল পরিবারের সবচেয়ে দামি হীরেটি কাঁচের প্রতিলিপি।',
    culpritName: 'তাপস বণিক', culpritRole: 'কারিগর', motiveBn: 'বিদেশি ঋণ শোধ করতে নকল পাথর বসানো।',
    keyClueBn: 'লেজার কাটের দাগ', keyClueNoteBn: 'খোদাই যন্ত্রে কাঁচের গুঁড়ো লেগে আছে।', secondClueBn: 'হলুদ মখমলের বক্স',
    witnessName: 'সুচরিতা দত্ত', witnessRole: 'ব্যবসায়ীর কন্যা'
  },
  {
    number: 10, chapterId: 1, titleBn: 'বিকিকিনির শেষ হিসাব', titleEn: 'Final Ledger of the Arcade', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'নিউ মার্কেট, পুরোনো আর্কাইভ গলি', dateBn: '২৯ অক্টোবর, রাত ১১:০০', backdrop: 'heroKolkataNoir', weatherEffect: 'rain',
    victimBn: 'হিমাদ্রি শেখর দাস (৫৬), অডিটর', hookBn: 'বাজারের বন্ধ দোকানের ভেতর পাওয়া গেল ছেঁড়া অডিট রিপোর্ট ও একটি রক্তাক্ত রুলার।',
    culpritName: 'কৌশিক নাথ', culpritRole: 'ব্যবসায়ী সমিতির কোষাধ্যক্ষ', motiveBn: 'চাঁদার তহবিলের গরমিল ঢাকতে অডিটরকে সরানো।',
    keyClueBn: 'লাল কালির অডিট পাতা', keyClueNoteBn: 'পাতায় স্পষ্ট লেখা ৪৮ লক্ষ টাকার ঘাটতি।', secondClueBn: 'ঘড়ি-মোড়া রুমাল',
    witnessName: 'অরুন্ধতী রায়', witnessRole: 'হিসাব পরীক্ষক'
  },

  // Chapter 2: নিখোঁজ মানুষের ডায়েরি (Cases 011 - 020)
  {
    number: 11, chapterId: 2, titleBn: 'যাদবপুরের শেষ কবিতা', titleEn: 'The Last Poem of Jadavpur', category: 'নিখোঁজ ব্যক্তি', difficulty: 'সহজ',
    locationBn: 'যাদবপুর, ছাত্রাবাসের ছাদ', dateBn: '০২ নভেম্বর, সকাল ০৭:১০', backdrop: 'heroKolkataNoir', weatherEffect: 'fog',
    victimBn: 'সৌম্যদীপ রায় (২২), সাহিত্যের ছাত্র', hookBn: 'ছাদে একটি খোলা ডায়েরি রেখে ছাত্রটি ভোররাত থেকে নিখোঁজ।',
    culpritName: 'ঋষভ ব্যানার্জি', culpritRole: 'সিনিয়র ছাত্রনেতা', motiveBn: 'পরীক্ষার প্রশ্ন ফাঁসের অভিযোগ থেকে বাঁচতে সৌম্যদীপকে ভয় দেখিয়ে লুকিয়ে রাখা।',
    keyClueBn: 'ছেঁড়া কবিতার পাতা', keyClueNoteBn: 'পাতার নিচে লুকানো একটি মোবাইল নম্বর।', secondClueBn: 'ছাদের জং-ধরা তালা',
    witnessName: 'তিথি সেন', witnessRole: 'সহপাঠী'
  },
  {
    number: 12, chapterId: 2, titleBn: 'ভিক্টোরিয়ার কুয়াশায়', titleEn: 'In the Mist of Victoria', category: 'নিখোঁজ ব্যক্তি', difficulty: 'মধ্যম',
    locationBn: 'ভিক্টোরিয়া মেমোরিয়াল প্রাঙ্গণ', dateBn: '০৫ নভেম্বর, ভোর ০৬:০০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'অনুষ্কা মুখার্জি (২৮), ফটোগ্রাফার', hookBn: 'তাঁর ক্যামেরাটি ঘাসের ওপর পাওয়া গেলেও মেমোরি কার্ড ও অনুষ্কা নিখোঁজ।',
    culpritName: 'সমীরণ চক্রবর্তী', culpritRole: 'প্রাইভেট নিরাপত্তারক্ষী', motiveBn: 'অনুষ্কার ক্যামেরায় ধরা পড়া অবৈধ পাচারের ছবি মুছে ফেলা।',
    keyClueBn: 'লেন্স ক্যাপের ছাপ', keyClueNoteBn: 'ক্যামেরার লেন্সে বুট জুতোর কাদা।', secondClueBn: 'ভাঙা ট্রাইপড',
    witnessName: 'রাহুল দেব', witnessRole: 'প্রাতঃভ্রমণকারী'
  },
  {
    number: 13, chapterId: 2, titleBn: 'শান্তিনিকেতনের হারিয়ে যাওয়া চিঠি', titleEn: 'Lost Letter of Shantiniketan', category: 'ঐতিহাসিক রহস্য', difficulty: 'মধ্যম',
    locationBn: 'বোলপুর, লালমাটির বাড়ি', dateBn: '০৯ নভেম্বর, সন্ধ্যা ০৫:২০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'জয়িতা চক্রবর্তী (৪৬), চিত্রশিল্পী', hookBn: 'পুরোনো একটি ছবি বিক্রির পরপরই শিল্পী নিখোঁজ হন।',
    culpritName: 'সৌগত মিত্র', culpritRole: 'আর্ট ডিলার', motiveBn: 'আসল ছবিটি চুরি করে নকলটি ফিরিয়ে দেওয়া।',
    keyClueBn: 'টারপেন্টাইনের দাগ', keyClueNoteBn: 'সদ্য আঁকা নকল ক্যানভাসের গন্ধ।', secondClueBn: 'রেলের পুরোনো পাস',
    witnessName: 'বনলতা দাশ', witnessRole: 'প্রতিবেশী'
  },
  {
    number: 14, chapterId: 2, titleBn: 'নীল ডায়েরির সতেরো পাতা', titleEn: 'Seventeen Pages of the Blue Diary', category: 'নিখোঁজ ব্যক্তি', difficulty: 'কঠিন',
    locationBn: 'শ্যামবাজার, পুরোনো মেসবাড়ি', dateBn: '১৩ নভেম্বর, রাত ০৯:৩০', backdrop: 'sceneStudy', weatherEffect: 'drizzle',
    victimBn: 'পার্থপ্রতিম ঘোষ (৩১), সাংবাদিক', hookBn: 'ডায়েরির ১৭ নম্বর পাতাটি ছেঁড়া, আর মেসের ঘর ভেতর থেকে এলোমেলো।',
    culpritName: 'শিশির বন্দ্যোপাধ্যায়', culpritRole: 'মেসের মালিক', motiveBn: 'বেআইনি ভাড়ার ব্যবসা ও জাল দলিলের তথ্য লুকোনো।',
    keyClueBn: 'কার্বন পেপারের ছাপ', keyClueNoteBn: 'উল্টো করে পড়লে একটি গুদামের ঠিকানা মেলে।', secondClueBn: 'চাবির গোছা',
    witnessName: 'নমিতা দে', witnessRole: 'তলার ভাড়াটে'
  },
  {
    number: 15, chapterId: 2, titleBn: 'গোলপার্কের অচেনা ঠিকানা', titleEn: 'Unknown Address in Golpark', category: 'পরিচয় রহস্য', difficulty: 'মধ্যম',
    locationBn: 'গোলপার্ক, পুরোনো ফ্ল্যাট', dateBn: '১৭ নভেম্বর, দুপুর ০২:১০', backdrop: 'heroKolkataNoir', weatherEffect: 'calm',
    victimBn: 'সুকন্যা হালদার (৩০), ব্যাংক কর্মকর্তা', hookBn: 'তাঁর আলমারিতে পাওয়া গেল তিনটি আলাদা নামের পাসপোর্ট।',
    culpritName: 'রাজীব ভট্টাচার্য', culpritRole: 'সহকর্মী ও প্রাক্তন প্রেমিক', motiveBn: 'সুকন্যার নামে জাল লোন নেওয়ার ঘটনা ধামাচাপা দেওয়া।',
    keyClueBn: 'পাসপোর্ট ভাঁজের নোট', keyClueNoteBn: 'হাতের লেখাটি রাজীবের সাথে হুবহু মিলে যায়।', secondClueBn: 'প্যাকেট-বন্দী সিম কার্ড',
    witnessName: 'শ্রাবণী পাল', witnessRole: 'ফ্ল্যাটমেট'
  },
  {
    number: 16, chapterId: 2, titleBn: 'বনগাঁ লোকালের নিখোঁজ ব্যাগ', titleEn: 'Missing Bag on the Bongaon Local', category: 'নিখোঁজ ব্যক্তি', difficulty: 'মধ্যম',
    locationBn: 'দমদম জংশন', dateBn: '২০ নভেম্বর, রাত ১০:১৫', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'বিবেকানন্দ দাস (৬৩), অবসরপ্রাপ্ত শিক্ষক', hookBn: 'সন্তানের বিয়ের গয়নার ব্যাগ নিয়ে ট্রেনে উঠে আর বাড়ি ফেরেননি।',
    culpritName: 'মনোজ সাঁতরা', culpritRole: 'ভুয়ো টিকিট পরীক্ষক', motiveBn: 'ট্রেন বিভ্রান্ত করে ব্যাগ হাতিয়ে নেওয়া।',
    keyClueBn: 'প্লাস্টিকের আইডি কার্ড', keyClueNoteBn: 'নকল হলোগ্রাম লাগানো রেলওয়ে ব্যাজ।', secondClueBn: 'ভেজা ছাতা',
    witnessName: 'কিশোর মণ্ডল', witnessRole: 'সহযাত্রী'
  },
  {
    number: 17, chapterId: 2, titleBn: 'কসবার নীরব ফ্ল্যাট', titleEn: 'Silent Apartment of Kasba', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'কঠিন',
    locationBn: 'কসবা, বহুতল আবাসন', dateBn: '২৩ নভেম্বর, সন্ধ্যা ০৮:২০', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'ইন্দিরা সেন (৩৭), মনোবিদ', hookBn: 'রোগীদের গোপন ফাইলগুলো খোলা অবস্থায় রেখে হঠাৎ গায়েব হয়ে যান।',
    culpritName: 'শৈবাল কর', culpritRole: 'প্রাক্তন রোগী ও আইনজীবী', motiveBn: 'নিজের অপরাধ স্বীকারের নোটটি ফাইল থেকে চুরি করা।',
    keyClueBn: 'ছেঁড়া প্রেসক্রিপশন', keyClueNoteBn: 'ওষুধের কোড নম্বর শৈবালের ফাইলের সাথে মেলে।', secondClueBn: 'অডিও ডিক্টাফোন',
    witnessName: 'পায়েল মিত্র', witnessRole: 'রিসেপশনিস্ট'
  },
  {
    number: 18, chapterId: 2, titleBn: 'টালিগঞ্জের অসম্পূর্ণ চিত্রনাট্য', titleEn: 'Unfinished Script of Tollygunge', category: 'নিখোঁজ ব্যক্তি', difficulty: 'সহজ',
    locationBn: 'টালিগঞ্জ স্টুডিও পাড়া', dateBn: '২৬ নভেম্বর, রাত ০৯:০০', backdrop: 'heroKolkataNoir', weatherEffect: 'drizzle',
    victimBn: 'মৃন্ময় রায় (৩৪), চিত্রনাট্যকার', hookBn: 'চূড়ান্ত স্ক্রিপ্ট জমা দেওয়ার দিন থেকে উধাও।',
    culpritName: 'সৌরভ গুহ', culpritRole: 'প্রযোজকের সহকারী', motiveBn: 'গল্পটি চুরি করে অন্য নামে বিক্রি করা।',
    keyClueBn: 'কপিরাইট ড্রাফট', keyClueNoteBn: 'ফাইলের মেটাডেটায় মৃন্ময়ের আসল নাম মুছে দেওয়া হয়নি।', secondClueBn: 'কফির কাপের লিপস্টিক',
    witnessName: 'চৈতালি রায়', witnessRole: 'এডিটর'
  },
  {
    number: 19, chapterId: 2, titleBn: 'বীরভূমের পুরোনো ডাকঘর', titleEn: 'Old Post Office of Birbhum', category: 'ঐতিহাসিক রহস্য', difficulty: 'কঠিন',
    locationBn: 'সিউড়ি, লাল ইটের ডাকঘর', dateBn: '৩০ নভেম্বর, বিকাল ০৪:১৫', backdrop: 'sceneHowrah', weatherEffect: 'calm',
    victimBn: 'অবিনাশ কর্মকার (৭১), পোস্টমাস্টার', hookBn: 'একটি ৫০ বছরের পুরোনো রেজিস্ট্রি চিঠি নিয়ে যাওয়ার পর নিখোঁজ।',
    culpritName: 'ভাস্কর মুখার্জি', culpritRole: 'স্থানীয় ঠিকাদার', motiveBn: 'জমির আসল মালিকানার চিঠিটি নষ্ট করা।',
    keyClueBn: 'পোড়া ডাকটিকিট', keyClueNoteBn: 'ডাকঘরের পেছনের বাগানে সদ্য পোড়ানো কাগজের ছাই।', secondClueBn: 'পিতলের সিল',
    witnessName: 'সুপর্ণা বাগদী', witnessRole: 'ডাকপিয়ন'
  },
  {
    number: 20, chapterId: 2, titleBn: 'শেষ পাতার তারিখ', titleEn: 'Date on the Final Page', category: 'নিখোঁজ ব্যক্তি', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'হাওড়া, পুরোনো লঞ্চঘাট', dateBn: '০৪ ডিসেম্বর, ভোর ০৫:৪০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'সায়ন চ্যাটার্জি (২৯), আইনজীবী', hookBn: 'ডায়েরির শেষ পাতায় লেখা ছিল একটি লঞ্চের নাম ও অসম্পূর্ণ সাক্ষ্যের সময়।',
    culpritName: 'দীপক রায়চৌধুরী', culpritRole: 'বড় ব্যবসায়ী', motiveBn: 'আদালতের সাক্ষ্য আটকাতে সায়নকে লুকিয়ে রাখা।',
    keyClueBn: 'লঞ্চের ঘাটের কুপন', keyClueNoteBn: 'কুপনের পেছনে দীপকের দেহরক্ষীর স্বাক্ষর।', secondClueBn: 'ভেজা ব্লেজার বোতাম',
    witnessName: 'রত্না দাস', witnessRole: 'লঞ্চ কর্মচারী'
  },

  // Chapter 3: জমিদার বাড়ির অভিশাপ (Cases 021 - 030)
  {
    number: 21, chapterId: 3, titleBn: 'মুর্শিদাবাদের রুবি নেকলেস', titleEn: 'Ruby Necklace of Murshidabad', category: 'চুরি', difficulty: 'মধ্যম',
    locationBn: 'লালবাগ, পুরোনো রাজবাড়ি', dateBn: '০৭ ডিসেম্বর, রাত ১১:৩০', backdrop: 'sceneStudy', weatherEffect: 'fog',
    victimBn: 'রাণীমা শর্মিষ্ঠা দেবী (৬৮)', hookBn: 'বংশপরম্পরার রুবি নেকলেসটি প্রদর্শনীর রাত্রেই গায়েব।',
    culpritName: 'অনুপম চৌধুরী', culpritRole: 'রাজবাড়ির তত্ত্বাবধায়ক', motiveBn: 'বাড়ি সংরক্ষণের ঋণ মেটাতে গোপনে বিক্রি।',
    keyClueBn: 'মখমলের সুতো', keyClueNoteBn: 'তত্ত্বাবধায়কের চাবির রিংয়ে আটকে থাকা লাল সুতো।', secondClueBn: 'খোলা সিন্দুকের দাগ',
    witnessName: 'কনকলতা দেবী', witnessRole: 'পরিচারিকা'
  },
  {
    number: 22, chapterId: 3, titleBn: 'বিষ্ণুপুরের পোড়ামাটির শাপ', titleEn: 'Terracotta Curse of Bishnupur', category: 'ঐতিহাসিক রহস্য', difficulty: 'মধ্যম',
    locationBn: 'বিষ্ণুপুর, রাসমঞ্চ সংলগ্ন বাড়ি', dateBn: '১০ ডিসেম্বর, সন্ধ্যা ০৬:২০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'সত্যব্রত মল্লিক (৬১), প্রত্নতাত্ত্বিক', hookBn: 'টেরাকোটা ফলকের নিচ থেকে উদ্ধার হওয়া পিতলের কৌটা উধাও।',
    culpritName: 'জয়ন্ত সিংহ', culpritRole: 'সহকারী গবেষক', motiveBn: 'প্রাচীন মুদ্রাগুলি বিদেশে পাচার।',
    keyClueBn: 'লাল মাটির পায়ের ছাপ', keyClueNoteBn: 'ছাদ থেকে গুদামে নেমে আসার স্পষ্ট চিহ্ন।', secondClueBn: 'ভাঙা ফলকের গুঁড়ো',
    witnessName: 'তুলসী মল্লিক', witnessRole: 'মন্দিরের সেবাইত'
  },
  {
    number: 23, chapterId: 3, titleBn: 'বর্ধমানের অন্ধকার কুঠুরি', titleEn: 'Dark Chamber of Burdwan', category: 'পারিবারিক গোপনীয়তা', difficulty: 'কঠিন',
    locationBn: 'বর্ধমান, প্রাচীন জমিদার কুঠি', dateBn: '১৩ ডিসেম্বর, রাত ১০:৪৫', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'নরেন্দ্রনাথ সেন (৭৪)', hookBn: 'বহু বছর বন্ধ থাকা চিলেকোঠার ঘর খুলতেই পাওয়া গেল পুরোনো এক কঙ্কাল ও দলিল।',
    culpritName: 'অরবিন্দ সেন', culpritRole: 'জ্যেষ্ঠ পুত্র', motiveBn: 'সৎ ভাইয়ের বৈধ উত্তরাধিকারের প্রমাণ লুকানো।',
    keyClueBn: 'জং-ধরা পিতলের আংটি', keyClueNoteBn: 'আংটিতে অরবিন্দের বাবার পারিবারিক চিহ্ন।', secondClueBn: 'পোকা-খাওয়া চিঠি',
    witnessName: 'সুধাংশু বৈদ্য', witnessRole: 'পারিবারিক বৈদ্য'
  },
  {
    number: 24, chapterId: 3, titleBn: 'হংসেশ্বরী মন্দিরের ছায়া', titleEn: 'Shadow of Hangseswari', category: 'ঐতিহাসিক রহস্য', difficulty: 'সহজ',
    locationBn: 'বাঁশবেড়িয়া, হুগলি', dateBn: '১৬ ডিসেম্বর, বিকাল ০৫:০০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'কিশোরীমোহন রায় (৫৯)', hookBn: 'পুরোনো তাম্রলিপি রাখার ঘরটি খোলা অবস্থায় পাওয়া যায়।',
    culpritName: 'প্রশান্ত পাল', culpritRole: 'স্থানীয় গাইড', motiveBn: 'চোরাচালানকারীর কাছে তথ্য বিক্রি।',
    keyClueBn: 'মোমবাতির গলিত দাগ', keyClueNoteBn: 'তালা খোলার সময় ব্যবহৃত রঙিন মোম।', secondClueBn: 'ছিঁড়ে যাওয়া ফিতে',
    witnessName: 'শ্যামলী রায়', witnessRole: 'স্থানীয় শিক্ষিকা'
  },
  {
    number: 25, chapterId: 3, titleBn: 'কোচবিহারের সোনালি তলোয়ার', titleEn: 'Golden Sword of Cooch Behar', category: 'চুরি', difficulty: 'কঠিন',
    locationBn: 'কোচবিহার প্রাসাদ সংলগ্ন সংগ্রহশালা', dateBn: '১৯ ডিসেম্বর, রাত ১২:৩০', backdrop: 'sceneStudy', weatherEffect: 'fog',
    victimBn: 'মিহিরকান্তি রায় (৫৩), কিউরেটর', hookBn: 'অ্যালার্ম না বাজিয়েই কাঁচের বাক্স থেকে উধাও প্রাচীন তলোয়ার।',
    culpritName: 'রঞ্জিত বর্মন', culpritRole: 'নিরাপত্তা প্রযুক্তিবিদ', motiveBn: 'সেন্সর বন্ধ করে চুরিতে সাহায্য।',
    keyClueBn: 'বাইপাস কেবল', keyClueNoteBn: 'সিস্টেম লগে রাত ১২:০৮-এ ম্যানুয়াল রিসেট।', secondClueBn: 'গ্লাস-কাটার দাগ',
    witnessName: 'মঞ্জুলা দেবী', witnessRole: 'সহকারী কিউরেটর'
  },
  {
    number: 26, chapterId: 3, titleBn: 'ভাঙা ঝাড়বাতির রাত', titleEn: 'Night of the Fallen Chandelier', category: 'হত্যা রহস্য', difficulty: 'কঠিন',
    locationBn: 'জোড়াসাঁকো সংলগ্ন পুরোনো ভবন', dateBn: '২২ ডিসেম্বর, রাত ০৯:৫০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'বিধানচন্দ্র ঘোষ (৬৬), ট্রাস্টি', hookBn: 'উৎসবের রাতে আচমকা ঝাড়বাতি খুলে পড়ে তাঁর মাথায়।',
    culpritName: 'সৌমেন ঘোষ', culpritRole: 'দূর সম্পর্কের নাতি', motiveBn: 'পুরোনো শিকল কেটে দুর্ঘটনা সাজানো।',
    keyClueBn: 'সমানভাবে কাটা তামার তার', keyClueNoteBn: 'মরিচা নয়—সদ্য কাটা প্লায়ারের দাগ।', secondClueBn: 'তেল মাখা মই',
    witnessName: 'কবিতা ঘোষ', witnessRole: 'গৃহকর্ত্রী'
  },
  {
    number: 27, chapterId: 3, titleBn: 'কাঁচের ঘরের প্রতিবিম্ব', titleEn: 'Reflection in the Glass House', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'মধ্যম',
    locationBn: 'চন্দননগর, পুরোনো ফরাসি ভিলা', dateBn: '২৫ ডিসেম্বর, রাত ০৮:১০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'এলেনা মুখার্জি (৪২)', hookBn: 'ভিলার আয়নায় লাল লিপস্টিক দিয়ে লেখা অদ্ভুত সতর্কবার্তা।',
    culpritName: 'রাহুল সেন', culpritRole: 'এলেনার স্বামী', motiveBn: 'সম্পত্তির ট্রাস্ট ভাঙতে স্ত্রীকে মানসিকভাবে দুর্বল করা।',
    keyClueBn: 'অদ্ভুত ছায়া-ছবি', keyClueNoteBn: 'নকল ভুতুড়ে শব্দ তৈরির ব্লুটুথ স্পিকার।', secondClueBn: 'লুকানো ওষুধের শিশি',
    witnessName: 'সুমনা দাস', witnessRole: 'চিকিৎসক'
  },
  {
    number: 28, chapterId: 3, titleBn: 'তালপাতার পুঁথির রহস্য', titleEn: 'Secret of the Palm-Leaf Manuscript', category: 'ঐতিহাসিক রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'নবদ্বীপ, প্রাচীন টোল', dateBn: '২৮ ডিসেম্বর, ভোর ০৬:৩০', backdrop: 'sceneStudy', weatherEffect: 'fog',
    victimBn: 'পণ্ডিত হরিপদ শাস্ত্রী (৭৮)', hookBn: 'শতবর্ষ পুরোনো পুঁথির শেষ তিনটি পাতা কেটে নেওয়া হয়েছে।',
    culpritName: 'দেবাঞ্জন মিশ্র', culpritRole: 'সংস্কৃত গবেষক', motiveBn: 'নিজের গবেষণা প্রমাণ করতে আসল পাতা চুরি।',
    keyClueBn: 'সূক্ষ্ম ব্লেডের কণা', keyClueNoteBn: 'দেবাঞ্জনের ব্যাগের কোণে পুরোনো তালপাতার গুঁড়ো।', secondClueBn: 'জাফরান কালি',
    witnessName: 'গোপাল শর্মা', witnessRole: 'শিষ্য'
  },
  {
    number: 29, chapterId: 3, titleBn: 'পুকুরঘাটের পুরোনো সিন্দুক', titleEn: 'The Pond-Side Iron Chest', category: 'পারিবারিক গোপনীয়তা', difficulty: 'মধ্যম',
    locationBn: 'হুগলি, পুরোনো গ্রাম', dateBn: '৩১ ডিসেম্বর, দুপুর ০১:৩০', backdrop: 'sceneGhat', weatherEffect: 'calm',
    victimBn: 'কামিনী রায় (৭০)', hookBn: 'পুকুর সংস্কারের সময় উঠে এল একটি তালাবদ্ধ লোহার সিন্দুক।',
    culpritName: 'নিতাই পাল', culpritRole: 'জমিদারের প্রাক্তন নায়েব', motiveBn: 'একাত্তর সালের চুরি করা দলিল লুকানো।',
    keyClueBn: 'মোম-সিল করা খাতা', keyClueNoteBn: 'খাতায় নিতাইয়ের বুড়ো আঙুলের ছাপ।', secondClueBn: 'পিতলের তালা',
    witnessName: 'মমতা রায়', witnessRole: 'নাতনি'
  },
  {
    number: 30, chapterId: 3, titleBn: 'শেষ উত্তরাধিকারী', titleEn: 'The Last Heir', category: 'পরিচয় রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'কলকাতা ও বর্ধমান সীমান্ত', dateBn: '০৩ জানুয়ারি, রাত ১১:০০', backdrop: 'sceneStudy', weatherEffect: 'fog',
    victimBn: 'সত্যেন্দ্র মল্লিক (৬৭)', hookBn: 'উইল পড়ার রাতেই হাজির হলেন নিজেকে আসল উত্তরাধিকারী দাবি করা এক অচেনা যুবক।',
    culpritName: 'অনির্বাণ দত্ত', culpritRole: 'ভুয়ো দাবিদার', motiveBn: 'ডিএনএ রিপোর্ট জাল করে জমিদারি দখল।',
    keyClueBn: 'জাল ল্যাব সিল', keyClueNoteBn: 'রিপোর্টের ফন্ট ও রেজিস্ট্রেশন নম্বর ভুয়ো।', secondClueBn: 'পুরোনো জন্মসনদ',
    witnessName: 'সুদেষ্ণা মল্লিক', witnessRole: 'পরিবারের আইনজীবী'
  },

  // Chapter 4: শেষ ফোনকল (Cases 031 - 040)
  {
    number: 31, chapterId: 4, titleBn: 'রাত বারোটার মিসড কল', titleEn: 'Midnight Missed Call', category: 'ব্ল্যাকমেইল', difficulty: 'সহজ',
    locationBn: 'সল্টলেক সেক্টর ৫', dateBn: '০৬ জানুয়ারি, রাত ১২:০৮', backdrop: 'heroKolkataNoir', weatherEffect: 'calm',
    victimBn: 'তন্ময় বসু (৩১), সফটওয়্যার ইঞ্জিনিয়ার', hookBn: 'অজানা নম্বর থেকে একটিই কল—তারপরই অফিসের সার্ভার লক।',
    culpritName: 'অভিষেক পাল', culpritRole: 'টিম লিড', motiveBn: 'কোড চুরির দায় তন্ময়ের ওপর চাপানো।',
    keyClueBn: 'ভিপিএন লগ', keyClueNoteBn: 'অভিষেকের ল্যাপটপ থেকে রাত ১২:০২-এ অ্যাক্সেস।', secondClueBn: 'সিম ট্রে',
    witnessName: 'অর্পিতা ঘোষ', witnessRole: 'সিস্টেম অ্যাডমিন'
  },
  {
    number: 32, chapterId: 4, titleBn: 'ভয়েস মেসেজের প্রতিধ্বনি', titleEn: 'Echo of the Voicemail', category: 'প্রতারণা', difficulty: 'মধ্যম',
    locationBn: 'নিউ টাউন, আইটি পার্ক', dateBn: '০৯ জানুয়ারি, রাত ০৯:৪০', backdrop: 'heroKolkataNoir', weatherEffect: 'drizzle',
    victimBn: 'শ্রুতি সেন (২৯), প্রজেক্ট ম্যানেজার', hookBn: 'নিজের কণ্ঠস্বরে পাঠানো ভুয়ো ভয়েস মেসেজের কারণে কোটি টাকা স্থানান্তর।',
    culpritName: 'সুবীর নাগ', culpritRole: 'অডিও ইঞ্জিনিয়ার', motiveBn: 'ভয়েস ক্লোন করে ব্যাংক অনুমোদন নেওয়া।',
    keyClueBn: 'ফ্রিকোয়েন্সি কাটের চিহ্ন', keyClueNoteBn: 'অডিওতে ব্যাকগ্রাউন্ড লুপ ধরা পড়েছে।', secondClueBn: 'ড্রাইভ ব্যাকআপ',
    witnessName: 'অর্ণব রায়', witnessRole: 'ব্যাংক ম্যানেজার'
  },
  {
    number: 33, chapterId: 4, titleBn: 'শেষ এসএমএস', titleEn: 'The Final SMS', category: 'হত্যা রহস্য', difficulty: 'কঠিন',
    locationBn: 'লেক টাউন, আবাসিক ফ্ল্যাট', dateBn: '১২ জানুয়ারি, রাত ১১:১৫', backdrop: 'sceneStudy', weatherEffect: 'fog',
    victimBn: 'রুম্পা দে (৩৬)', hookBn: '"আমি ভালো আছি"—মৃত্যুর ঠিক ১০ মিনিট পর পাঠানো হয়েছিল এই মেসেজ।',
    culpritName: 'সিদ্ধার্থ দে', culpritRole: 'স্বামী', motiveBn: 'আর্থিক বিমা দাবি পেতে মৃত্যুকে স্বাভাবিক দেখানো।',
    keyClueBn: 'অটোকরেক্টের ভুল', keyClueNoteBn: 'রুম্পা বাংলায় টাইপ করতেন, কিন্তু মেসেজটি রোমান হরফে পাঠানো।', secondClueBn: 'ফোনের চার্জ লগ',
    witnessName: 'পলি সেন', witnessRole: 'প্রতিবেশী'
  },
  {
    number: 34, chapterId: 4, titleBn: 'ডিলিটেড চ্যাটের ছায়া', titleEn: 'Shadow of the Deleted Chat', category: 'ব্ল্যাকমেইল', difficulty: 'মধ্যম',
    locationBn: 'গার্ডেনরিচ', dateBn: '১৫ জানুয়ারি, বিকাল ০৪:৩০', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'কামরুল ইসলাম (৪৩), ঠিকাদার', hookBn: 'হোয়াটসঅ্যাপ ব্যাকআপ মুছে দেওয়ার পরও ক্লাউডে রয়ে গেছে একটি ছবি।',
    culpritName: 'শাকিল আহমেদ', culpritRole: 'ব্যবসায়িক প্রতিনিধি', motiveBn: 'টেন্ডারের গোপন দরপত্র ফাঁস করা।',
    keyClueBn: 'স্ক্রিনশট মেটাডেটা', keyClueNoteBn: 'ছবিটি শাকিলের ফোন থেকে পাঠানো হয়েছিল।', secondClueBn: 'সিম কার্ডের খোল',
    witnessName: 'নাদিয়া পারভীন', witnessRole: 'সচিব'
  },
  {
    number: 35, chapterId: 4, titleBn: 'পাবলিক বুথের কল', titleEn: 'Call from the Public Booth', category: 'নিখোঁজ ব্যক্তি', difficulty: 'মধ্যম',
    locationBn: 'ব্যারাকপুর, পুরোনো বাজার', dateBn: '১৮ জানুয়ারি, রাত ০৮:০০', backdrop: 'heroKolkataNoir', weatherEffect: 'drizzle',
    victimBn: 'সন্তু কর্মকার (২৫)', hookBn: 'শেষ ফোনটি এসেছিল বন্ধ হয়ে যাওয়া একটি ল্যান্ডলাইন বুথ থেকে।',
    culpritName: 'রতন পাল', culpritRole: 'দোকানদার', motiveBn: 'পুরোনো লাইন জুড়ে চাঁদার ফোন করা।',
    keyClueBn: 'টানা কালো তার', keyClueNoteBn: 'বাইরের বক্সে অবৈধ জাম্পার সংযোগ।', secondClueBn: 'পয়সার কয়েন',
    witnessName: 'মিলন ঘোষ', witnessRole: 'নাইট গার্ড'
  },
  {
    number: 36, chapterId: 4, titleBn: 'ডেথ অ্যালার্ম', titleEn: 'The Death Alarm', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'কঠিন',
    locationBn: 'আলিয়া সংলগ্ন ফ্ল্যাট', dateBn: '২১ জানুয়ারি, সকাল ০৬:০০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'অমিতাভ রায় (৪৮)', hookBn: 'প্রতিদিন সকাল ৬টায় বাজা অ্যালার্মের বদলে বেজে উঠল রেকর্ড করা হুমকি।',
    culpritName: 'নয়নতারা রায়', culpritRole: 'প্রাক্তন স্ত্রী', motiveBn: 'বিবাহবিচ্ছেদের দেনা আদায়ে চাপ সৃষ্টি।',
    keyClueBn: 'ব্লুটুথ পেয়ারিং লিস্ট', keyClueNoteBn: 'রাতে অজ্ঞাত ডিভাইস সংযুক্ত হয়েছিল।', secondClueBn: 'পুরোনো ঘড়ি',
    witnessName: 'রবি মাঝি', witnessRole: 'কেয়ারটেকার'
  },
  {
    number: 37, chapterId: 4, titleBn: 'ভিডিও কলের পেছনে', titleEn: 'Behind the Video Call', category: 'প্রতারণা', difficulty: 'কঠিন',
    locationBn: 'টালিগঞ্জ, অভিজাত ক্লাব', dateBn: '২৪ জানুয়ারি, রাত ১০:০০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'প্রণব ব্যানার্জি (৬০)', hookBn: 'বিদেশি পুত্রের ভিডিও কল ভেবে লক্ষ লক্ষ টাকা পাঠিয়ে প্রতারিত।',
    culpritName: 'আকাশ ভৌমিক', culpritRole: 'সাইবার প্রতারক', motiveBn: 'ডিপফেক ভিডিও বানিয়ে অর্থ আত্মসাৎ।',
    keyClueBn: 'ফ্রেম-ড্রপ বিশ্লেষণ', keyClueNoteBn: 'মুখের পাশে আলোর অসামঞ্জস্যতা।', secondClueBn: 'ব্যাংক আইএফএসসি স্লিপ',
    witnessName: 'রূপা ব্যানার্জি', witnessRole: 'গৃহবধূ'
  },
  {
    number: 38, chapterId: 4, titleBn: 'অসম্পূর্ণ কনফারেন্স কল', titleEn: 'Incomplete Conference Call', category: 'ব্ল্যাকমেইল', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'ডালহৌসি, কর্পোরেট অফিস', dateBn: '২৭ জানুয়ারি, রাত ০৭:৪৫', backdrop: 'heroKolkataNoir', weatherEffect: 'fog',
    victimBn: 'সন্দীপন মিত্র (৫২), সিইও', hookBn: 'বোর্ড মিটিংয়ের মাঝখানেই কেউ গোপন অডিও লাইন খুলে দেয়।',
    culpritName: 'তৃণা চ্যাটার্জি', culpritRole: 'ভাইস প্রেসিডেন্ট', motiveBn: 'সিইওকে সরিয়ে নিজে পদ দখল করা।',
    keyClueBn: 'আইপি এক্সটেনশন লগ', keyClueNoteBn: 'লুকানো রেকর্ডিং রুমটি তৃণার ডেস্কে যুক্ত।', secondClueBn: 'হ্যান্ডওভার ফাইল',
    witnessName: 'শান্তনু বসু', witnessRole: 'আইটি অফিসার'
  },
  {
    number: 39, chapterId: 4, titleBn: 'সিম কার্ড বদলের রাত', titleEn: 'Night of the SIM Swap', category: 'প্রতারণা', difficulty: 'মধ্যম',
    locationBn: 'বালিগঞ্জ সার্কুলার রোড', dateBn: '৩০ জানুয়ারি, দুপুর ০৩:২০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'দিলীপ কুণ্ডু (৬৫)', hookBn: 'ফোনের নেটওয়ার্ক বন্ধ হওয়ার আধ ঘণ্টার মধ্যে অ্যাকাউন্ট ফাঁকা।',
    culpritName: 'সৌম্যজিৎ সাধু', culpritRole: 'টেলিকম এজেন্ট', motiveBn: 'জাল কেওয়াইসি ব্যবহার করে সিম ক্লোন।',
    keyClueBn: 'অস্বাক্ষরিত ফর্ম', keyClueNoteBn: 'আঙুলের ছাপটি দিলীপবাবুর নয়।', secondClueBn: 'ওটিপি ট্র্যাক লগ',
    witnessName: 'অদিতি কুণ্ডু', witnessRole: 'কন্যা'
  },
  {
    number: 40, chapterId: 4, titleBn: 'ফাঁকা নম্বর', titleEn: 'The Unlisted Number', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'সাঁতরাগাছি', dateBn: '০২ ফেব্রুয়ারি, রাত ১১:৩০', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'ইন্দ্রনীল সেন (৩৮), সাক্ষী', hookBn: 'মারা যাওয়ার আগে তিনি শুধু একটিই সংখ্যা ডায়াল করতে পেরেছিলেন।',
    culpritName: 'সম্রাট মণ্ডল', culpritRole: 'গুদাম মালিক', motiveBn: 'পাচারের হিসাব ফাঁস হওয়া আটকানো।',
    keyClueBn: 'রিডায়াল লিস্ট', keyClueNoteBn: 'শেষ নম্বরটি সম্রাটের গোপন গুদামের ল্যান্ডলাইন।', secondClueBn: 'ছেঁড়া কল লগ',
    witnessName: 'সুবোধ ঘোষ', witnessRole: 'রেল কর্মী'
  },

  // Chapter 5: নদীর ধারে রহস্য (Cases 041 - 050)
  {
    number: 41, chapterId: 5, titleBn: 'প্রিন্সেপ ঘাটের নীল নৌকা', titleEn: 'Blue Boat of Prinsep Ghat', category: 'নিখোঁজ ব্যক্তি', difficulty: 'মধ্যম',
    locationBn: 'প্রিন্সেপ ঘাট, হুগলি নদী', dateBn: '০৫ ফেব্রুয়ারি, রাত ১০:১০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'অমৃতা রায় (২৭), শিল্পী', hookBn: 'সাদা পালতোলা নৌকার বদলে ঘাটে ভিড়ল একটি রক্তমাখা নীল নৌকা।',
    culpritName: 'গৌরাঙ্গ মাঝি', culpritRole: 'নৌকা ভাড়া ব্যবসায়ী', motiveBn: 'চোরাই জিনিস পাচারে ধরা পড়ার ভয়।',
    keyClueBn: 'রঙের দাগ', keyClueNoteBn: 'নীল রঙের টাটকা দাগ বৈঠার মাথায়।', secondClueBn: 'শখের স্কেচবুক',
    witnessName: 'সুকান্ত দাস', witnessRole: 'ফটোগ্রাফার'
  },
  {
    number: 42, chapterId: 5, titleBn: 'ডায়মন্ড হারবারের জাল', titleEn: 'Net of Diamond Harbour', category: 'হত্যা রহস্য', difficulty: 'কঠিন',
    locationBn: 'ডায়মন্ড হারবার জেটি', dateBn: '০৮ ফেব্রুয়ারি, ভোর ০৫:০০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'কার্তিক হালদার (৪৪), মৎস্যজীবী', hookBn: 'মাছ ধরার জালে আটকে মিলল একটি দামী ঘড়ি ও চামড়ার ব্যাগ।',
    culpritName: 'বংশী মণ্ডল', culpritRole: 'ট্রলার মালিক', motiveBn: 'অবৈধ মালামাল হারানোর সন্দেহে বিবাদ।',
    keyClueBn: 'ট্রলারের নাইলন জাল', keyClueNoteBn: 'ঘড়ির বেল্টে বংশীর ট্রলারের চিহ্ন।', secondClueBn: 'তেলের ড্রাম',
    witnessName: 'লক্ষ্মী হালদার', witnessRole: 'স্ত্রী'
  },
  {
    number: 43, chapterId: 5, titleBn: 'বাগবাজারের ভেসে আসা চিঠি', titleEn: 'Floating Letter at Bagbazar', category: 'পারিবারিক গোপনীয়তা', difficulty: 'সহজ',
    locationBn: 'বাগবাজার ঘাট', dateBn: '১১ ফেব্রুয়ারি, সন্ধ্যা ০৬:৩০', backdrop: 'sceneGhat', weatherEffect: 'drizzle',
    victimBn: 'সুভাষিণী দেবী (৭৩)', hookBn: 'কাঁচের বোতলে ভাসমান চিঠিতে লেখা ছিল চল্লিশ বছর আগের এক অপরাধের কথা।',
    culpritName: 'প্রভাত ঘোষ', culpritRole: 'দূর সম্পর্কের দেবর', motiveBn: 'জাল দলিল তৈরি করে জমি দখল।',
    keyClueBn: 'পানিকে রুখে রাখা মোম', keyClueNoteBn: 'বোতলের ছিপিতে প্রভাতের বাড়ির পুরোনো সিল।', secondClueBn: 'পুরোনো ছবি',
    witnessName: 'রিনা পাল', witnessRole: 'সমাজকর্মী'
  },
  {
    number: 44, chapterId: 5, titleBn: 'সুন্দরবনের নিঃশব্দ খাঁড়ি', titleEn: 'Silent Creek of Sundarbans', category: 'চুরি', difficulty: 'কঠিন',
    locationBn: 'ক্যানিং ও মাতলা নদী', dateBn: '১৪ ফেব্রুয়ারি, রাত ১১:৪০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'প্রবীর নস্কর (৩৯), বনকর্মী', hookBn: 'গোপন টহল নৌকা থেকে উধাও রেডিও সেট ও নকশা।',
    culpritName: 'মদন সর্দার', culpritRole: 'নৌ-চালক', motiveBn: 'চোরাশিকারীদের পথ দেখানো।',
    keyClueBn: 'নোনা কাদার দাগ', keyClueNoteBn: 'রেডিও বক্সে নির্দিষ্ট খাঁড়ির কাদা।', secondClueBn: 'ভাঙা কম্পাস',
    witnessName: 'সুমিত মণ্ডল', witnessRole: 'ফরেস্ট রেঞ্জার'
  },
  {
    number: 45, chapterId: 5, titleBn: 'বেলুড় ঘাটের ঘণ্টাধ্বনি', titleEn: 'Bell at Belur Ghat', category: 'পরিচয় রহস্য', difficulty: 'মধ্যম',
    locationBn: 'বেলুড় ও দক্ষিণেশ্বর ফেরিঘাট', dateBn: '১৭ ফেব্রুয়ারি, সন্ধ্যা ০৭:০০', backdrop: 'sceneGhat', weatherEffect: 'calm',
    victimBn: 'অজ্ঞাতপরিচয় বৃদ্ধ (৬৮)', hookBn: 'ফেরিতে পাওয়া বৃদ্ধের পকেটে ছিল কেবল একটি পুরোনো ডাকটিকিট ও চাবি।',
    culpritName: 'অলোক পাল', culpritRole: 'ভাতিজা', motiveBn: 'স্মৃতিভ্রংশের সুযোগ নিয়ে বৃদ্ধকে বাড়ি থেকে সরিয়ে দেওয়া।',
    keyClueBn: 'চাবির ট্যাগ', keyClueNoteBn: 'চাবিটি বালি এলাকার একটি ব্যাংকের লকারের।', secondClueBn: 'পুরোনো রুমাল',
    witnessName: 'নির্মলা দেবী', witnessRole: 'ফেরিযাত্রী'
  },
  {
    number: 46, chapterId: 5, titleBn: 'কুয়াশার সেতু', titleEn: 'The Bridge in Fog', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'বিদ্যাসাগর সেতু সংলগ্ন ঘাট', dateBn: '২০ ফেব্রুয়ারি, রাত ০১:০০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'বিপ্লব সেন (৪১), প্রকৌশলী', hookBn: 'ব্রিজ পরিদর্শনের রাতে নিচের ঘাটে তাঁর হেলমেট ভেসে ওঠে।',
    culpritName: 'সুজন ভদ্র', culpritRole: 'নির্মাণ ঠিকাদার', motiveBn: 'নিম্নমানের সামগ্রীর রিপোর্ট ধামাচাপা দেওয়া।',
    keyClueBn: 'হেলমেটের আঁচড়', keyClueNoteBn: 'হেলমেটে স্টিলের রডের রঙ লেগে আছে।', secondClueBn: 'পরিদর্শন রিপোর্ট',
    witnessName: 'রাহুল কর', witnessRole: 'সাইট সুপারভাইজার'
  },
  {
    number: 47, chapterId: 5, titleBn: 'গঙ্গাসাগরের হারিয়ে যাওয়া পুঁটলি', titleEn: 'Lost Bundle at Gangasagar', category: 'প্রতারণা', difficulty: 'মধ্যম',
    locationBn: 'সাগর দ্বীপ, কচুবেড়িয়া ঘাট', dateBn: '২৩ ফেব্রুয়ারি, সকাল ০৮:০০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'রেবতী মোহন (৫৮)', hookBn: 'তীর্থযাত্রার ভিড়ে সোনালি কলস চুরি করে পালিয়েছে এক ছদ্মবেশী।',
    culpritName: 'বীরেন দাস', culpritRole: 'ভুয়ো পণ্ডিত', motiveBn: 'ধর্মীয় বিশ্বাসের সুযোগ নিয়ে প্রতারণা।',
    keyClueBn: 'আলগা দাড়ির আঠা', keyClueNoteBn: 'ঘাটের পাশে পড়ে থাকা ছদ্মবেশের সরঞ্জাম।', secondClueBn: 'টিকিটের ছেঁড়া অংশ',
    witnessName: 'সাবিত্রী দেবী', witnessRole: 'তীর্থযাত্রী'
  },
  {
    number: 48, chapterId: 5, titleBn: 'নৈহাটির পুরোনো জেটি', titleEn: 'Old Jetty of Naihati', category: 'ব্ল্যাকমেইল', difficulty: 'মধ্যম',
    locationBn: 'নৈহাটি ফেরিঘাট', dateBn: '২৬ ফেব্রুয়ারি, রাত ০৯:১৫', backdrop: 'sceneGhat', weatherEffect: 'rain',
    victimBn: 'শুভ্রা মণ্ডল (৩৫)', hookBn: 'গোপন খামের টাকা রাখার পরও হুমকির ফোন থামেনি।',
    culpritName: 'পল্লব বসু', culpritRole: 'পাড়ার ক্লাব সচিব', motiveBn: 'অর্থ আদায় অব্যাহত রাখা।',
    keyClueBn: 'চিহ্নিত টাকার নোট', keyClueNoteBn: 'ফটোকপির সিরিয়াল নম্বর পল্লবের পকেটে পাওয়া যায়।', secondClueBn: 'রেইনকোটের টুকরো',
    witnessName: 'সমীর মণ্ডল', witnessRole: 'দোকানদার'
  },
  {
    number: 49, chapterId: 5, titleBn: 'দামোদরের ভাঙা বাঁধ', titleEn: 'Broken Embankment of Damodar', category: 'প্রতারণা', difficulty: 'কঠিন',
    locationBn: 'দুর্গাপুর ব্যারেজ', dateBn: '০১ মার্চ, সন্ধ্যা ০৬:১০', backdrop: 'sceneGhat', weatherEffect: 'drizzle',
    victimBn: 'অরুণাভ দত্ত (৫০)', hookBn: 'বাঁধ মেরামতির নথিতে স্বাক্ষর জাল করে কোটি টাকা তোলা হয়েছে।',
    culpritName: 'সুনীল চ্যাটার্জি', culpritRole: 'প্রজেক্ট ইঞ্জিনিয়ার', motiveBn: 'ভুয়ো বিল অনুমোদন।',
    keyClueBn: 'জাল রাবার স্ট্যাম্প', keyClueNoteBn: 'স্ট্যাম্পের "গ" অক্ষরটি ভাঙা।', secondClueBn: 'চেকবুকের পাতা',
    witnessName: 'তানিয়া সেন', witnessRole: 'হিসাবরক্ষক'
  },
  {
    number: 50, chapterId: 5, titleBn: 'হুগলির শেষ লঞ্চ', titleEn: 'Last Ferry on the Hooghly', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'আহিরীটোলা ঘাট', dateBn: '০৪ মার্চ, রাত ১১:৫৫', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'দেবরাজ মিত্র (৪৯)', hookBn: 'রাতের শেষ লঞ্চে উঠেছিলেন দুই জন; পাড়ে নামলেন কেবল একজন।',
    culpritName: 'কুণাল রায়', culpritRole: 'প্রাক্তন অংশীদার', motiveBn: 'পুরোনো ব্যবসায়িক শত্রুতা।',
    keyClueBn: 'দ্বৈত টিকিট', keyClueNoteBn: 'দুটো টিকিটের পেছনেই একই কোড লেখা।', secondClueBn: 'লাইফ জ্যাকেটের ছেঁড়া ফিতে',
    witnessName: 'তপন মাঝি', witnessRole: 'লঞ্চ সারেং'
  },

  // Chapter 6: মুখোশের আড়ালে (Cases 051 - 060)
  {
    number: 51, chapterId: 6, titleBn: 'রবীন্দ্র সদনের লাল পর্দা', titleEn: 'Red Curtain of Rabindra Sadan', category: 'হত্যা রহস্য', difficulty: 'মধ্যম',
    locationBn: 'রবীন্দ্র সদন, গ্রিনরুম', dateBn: '০৭ মার্চ, রাত ০৯:৩০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'শর্মিলা রায় (৩৮), অভিনেত্রী', hookBn: 'মঞ্চের বিরতির ঠিক আগে গ্রিনরুমে তাঁর পানীয়ের গ্লাসে বিষ মেশানো হয়।',
    culpritName: 'অদিতি সেন', culpritRole: 'সহ-অভিনেত্রী', motiveBn: 'প্রধান চরিত্রের ঈর্ষা।',
    keyClueBn: 'মেকআপ বক্সের শিশি', keyClueNoteBn: 'শিশির ঢাকনায় আঙুলের ছাপ স্পষ্ট।', secondClueBn: 'ছেঁড়া স্ক্রিপ্ট',
    witnessName: 'তুষার ভট্টাচার্য', witnessRole: 'পরিচালক'
  },
  {
    number: 52, chapterId: 6, titleBn: 'মুখোশ শিল্পীর ছায়া', titleEn: 'Shadow of the Mask Maker', category: 'পরিচয় রহস্য', difficulty: 'মধ্যম',
    locationBn: 'চড়িদা, পুরুলিয়া', dateBn: '১০ মার্চ, বিকাল ০৫:৪০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'রামপদ সূত্রধর (৬২)', hookBn: 'একটি ছৌ মুখোশের ভেতর লুকানো ছিল নিখোঁজ ব্যক্তির আধার কার্ড।',
    culpritName: 'শ্যামল সূত্রধর', culpritRole: 'শিষ্য', motiveBn: 'পরিচয় বদলে ফেরারি জীবন যাপন।',
    keyClueBn: 'তুলির দাগ', keyClueNoteBn: 'মুখোশের ভেতরের রঙে হাতের ছাপ।', secondClueBn: 'পুরোনো ছবি',
    witnessName: 'মীনাক্ষী দেবী', witnessRole: 'গ্রাম্য শিল্পী'
  },
  {
    number: 53, chapterId: 6, titleBn: 'দ্বৈত জীবনের ডায়েরি', titleEn: 'Diary of a Double Life', category: 'পরিচয় রহস্য', difficulty: 'কঠিন',
    locationBn: 'বেহালা, নতুন আবাসন', dateBn: '১৩ মার্চ, রাত ০৮:১৫', backdrop: 'heroKolkataNoir', weatherEffect: 'drizzle',
    victimBn: 'সুদীপ্ত/সৌমেন রায় (৪০)', hookBn: 'একই মানুষ শহরের দুই প্রান্তে দুটি আলাদা পরিবার চালাতেন।',
    culpritName: 'সৌমেন নিজেই (ভুয়ো নিখোঁজ)', culpritRole: 'বীমা প্রতারক', motiveBn: 'মৃত্যুর ভান করে বিমা দাবি।',
    keyClueBn: 'দুটো আলাদা সই', keyClueNoteBn: 'উভয় স্বাক্ষরেই একই বাঁকা দাগ।', secondClueBn: 'ফ্লাইট টিকিট',
    witnessName: 'সুমিত্রা রায়', witnessRole: 'স্ত্রী'
  },
  {
    number: 54, chapterId: 6, titleBn: 'বেহালাবাদকের গোপন নোট', titleEn: 'Secret Note of the Violinist', category: 'ব্ল্যাকমেইল', difficulty: 'সহজ',
    locationBn: 'গড়িয়াহাট, সংগীত একাডেমি', dateBn: '১৬ মার্চ, সন্ধ্যা ০৬:০০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'উৎপল ভট্টাচার্য (৪৭)', hookBn: 'বেহালার খাপের ভেতর লুকানো হুমকির চিরকুট।',
    culpritName: 'ঋদ্ধিমান কর', culpritRole: 'ছাত্র', motiveBn: 'বৃত্তির পরীক্ষায় জালিয়াতি।',
    keyClueBn: 'রজনের দাগ', keyClueNoteBn: 'চিরকুটের কাগজে বেহালার রজন লেগে আছে।', secondClueBn: 'ছেঁড়া তার',
    witnessName: 'মধুমিতা সেন', witnessRole: 'অধ্যক্ষ'
  },
  {
    number: 55, chapterId: 6, titleBn: 'যাত্রাপালার নকল রাজা', titleEn: 'The Fake King of Jatra', category: 'প্রতারণা', difficulty: 'মধ্যম',
    locationBn: 'চিৎপুর, যাত্রাপাড়া', dateBn: '১৯ মার্চ, রাত ১০:৩০', backdrop: 'heroKolkataNoir', weatherEffect: 'fog',
    victimBn: 'নিত্যানন্দ পাল (৫৮)', hookBn: 'শো-এর অগ্রিম টাকা নিয়ে মূল শিল্পী রাতারাতি উধাও।',
    culpritName: 'ভোলানাথ ঘোষ', culpritRole: 'বুকিং এজেন্ট', motiveBn: 'অর্থ আত্মসাৎ করে অন্য দলের সাথে চুক্তি।',
    keyClueBn: 'দ্বৈত চুক্তিপত্র', keyClueNoteBn: 'ভোলানাথের ডায়েরিতে আসল হিসাব।', secondClueBn: 'নকল মুকুট',
    witnessName: 'আলো পাল', witnessRole: 'অভিনেত্রী'
  },
  {
    number: 56, chapterId: 6, titleBn: 'স্টুডিওর ভাঙা আয়না', titleEn: 'Broken Mirror of the Studio', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'কঠিন',
    locationBn: 'দক্ষিণ কলকাতা, আর্ট গ্যালারি', dateBn: '২২ মার্চ, রাত ০৮:৪৫', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'নীলাদ্রি মিত্র (৩৬)', hookBn: 'প্রতিটি প্রতিকৃতির মুখ রঙ দিয়ে মুছে দেওয়া হয়েছে।',
    culpritName: 'তানিয়া মিত্র', culpritRole: 'প্রাক্তন মডেল', motiveBn: 'অনুমতি ছাড়া ব্যক্তিগত ছবি প্রদর্শনের প্রতিবাদ।',
    keyClueBn: 'ব্ল্যাক স্প্রে ক্যান', keyClueNoteBn: 'ক্যানের মুখে তানিয়ার নখ-পালিশ।', secondClueBn: 'অ্যালবাম',
    witnessName: 'রাজদীপ সেন', witnessRole: 'গ্যালারি মালিক'
  },
  {
    number: 57, chapterId: 6, titleBn: 'রংতুলির আড়ালে', titleEn: 'Behind the Paintbrush', category: 'চুরি', difficulty: 'মধ্যম',
    locationBn: 'মল্লিক বাজার', dateBn: '২৫ মার্চ, দুপুর ০৩:০০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'সোমনাথ দে (৫৩)', hookBn: 'নিলামের আগে নকল ছবি বদলে আসলটি পাচার।',
    culpritName: 'বিকাশ সাহা', culpritRole: 'ফ্রেমিং মিস্ত্রি', motiveBn: 'ফ্রেম বদলানোর সুযোগে আসল ক্যানভাস সরানো।',
    keyClueBn: 'পেরেকের নতুন ছিদ্র', keyClueNoteBn: 'পেছনের কাঠে সদ্য খোলা চিহ্ন।', secondClueBn: 'বাইরে যাওয়ার গেট পাস',
    witnessName: 'সুপর্ণা দে', witnessRole: 'শিল্পীর স্ত্রী'
  },
  {
    number: 58, chapterId: 6, titleBn: 'কলের গানের শেষ রেকর্ড', titleEn: 'Last Gramophone Record', category: 'ঐতিহাসিক রহস্য', difficulty: 'কঠিন',
    locationBn: 'উত্তর কলকাতা, হেদুয়া', dateBn: '২৮ মার্চ, সন্ধ্যা ০৭:২০', backdrop: 'sceneStudy', weatherEffect: 'drizzle',
    victimBn: 'প্রফুল্ল মুখার্জি (৭৬)', hookBn: 'একটি পুরোনো ৭৮-আরপিএম রেকর্ডে লুকানো ছিল পারিবারিক গোপন স্বীকারোক্তি।',
    culpritName: 'শান্তি মুখার্জি', culpritRole: 'নাতি', motiveBn: 'রেকর্ডটি ভেঙে পুরোনো সত্য গোপন রাখা।',
    keyClueBn: 'স্ক্র্যাচ-করা ভিনাইল', keyClueNoteBn: 'সুঁইয়ে লেগে থাকা কাঁচের গুঁড়ো।', secondClueBn: 'পুরোনো কভার',
    witnessName: 'অনুপমা দেবী', witnessRole: 'কন্যা'
  },
  {
    number: 59, chapterId: 6, titleBn: 'ফ্যাশন শোর শেষ আলো', titleEn: 'Final Light of the Runway', category: 'ব্ল্যাকমেইল', difficulty: 'মধ্যম',
    locationBn: 'ইএম বাইপাস, হোটেল', dateBn: '৩১ মার্চ, রাত ১১:০০', backdrop: 'heroKolkataNoir', weatherEffect: 'calm',
    victimBn: 'রিয়া সেনগুপ্ত (২৬)', hookBn: 'শো শেষ হতেই তাঁর ডিজাইন করা পোশাকের নকশা ইন্টারনেটে ফাঁস।',
    culpritName: 'কবীর মিত্র', culpritRole: 'সহকারী ডিজাইনার', motiveBn: 'নিজের ব্র্যান্ড চালু করতে চুরি।',
    keyClueBn: 'ইউএসবি ড্রাইভ', keyClueNoteBn: 'ড্রাইভে কবীরের ইমেইল ব্যাকআপ।', secondClueBn: 'নকশার খাতা',
    witnessName: 'নীতা দাস', witnessRole: 'কোরিওগ্রাফার'
  },
  {
    number: 60, chapterId: 6, titleBn: 'মুখোশধারী অতিথি', titleEn: 'The Masked Guest', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'পার্ক স্ট্রিট, ব্যক্তিগত পার্টি', dateBn: '০৩ এপ্রিল, রাত ১২:৩০', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'রাজেশ্বর রায় (৫৫)', hookBn: 'মাস্কড পার্টিতে সবার মুখ ঢাকা থাকা অবস্থায় ঘটে গেল এক নিখুঁত অপরাধ।',
    culpritName: 'ধ্রুব সেন', culpritRole: 'প্রতিদ্বন্দ্বী প্রযোজক', motiveBn: 'চুক্তি ছিনিয়ে নিতে মুখোশ বদল।',
    keyClueBn: 'রুপোর পালক', keyClueNoteBn: 'ধ্রুবের কোটে আটকে থাকা লাল পালক।', secondClueBn: 'পার্টির গেস্ট লিস্ট',
    witnessName: 'মেঘনা রায়', witnessRole: 'আয়োজক'
  },

  // Chapter 7: হাসপাতালের গোপন ফাইল (Cases 061 - 070)
  {
    number: 61, chapterId: 7, titleBn: 'ওয়ার্ড নম্বর ৯', titleEn: 'Ward Number 9', category: 'নিখোঁজ ব্যক্তি', difficulty: 'মধ্যম',
    locationBn: 'পার্ক সার্কাস, পুরোনো হাসপাতাল', dateBn: '০৬ এপ্রিল, রাত ০২:০০', backdrop: 'sceneHowrah', weatherEffect: 'rain',
    victimBn: 'আব্দুল করিম (৫১)', hookBn: 'রাতে ভর্তি হওয়া রোগী সকালের মধ্যে রেজিস্টার থেকে উধাও।',
    culpritName: 'ডা. সোমনাথ কর', culpritRole: 'ডিউটি ডাক্তার', motiveBn: 'ভুল চিকিৎসার ঘটনা ধামাচাপা দেওয়া।',
    keyClueBn: 'ছেঁড়া বেডশিট ট্যাগ', keyClueNoteBn: 'নাম বদলে নতুন কার্ড বানানো হয়েছে।', secondClueBn: 'সিসিটিভি ব্ল্যাঙ্ক লগ',
    witnessName: 'সালমা খাতুন', witnessRole: 'নার্স'
  },
  {
    number: 62, chapterId: 7, titleBn: 'ভুয়ো মৃত্যুর সনদ', titleEn: 'Forged Death Certificate', category: 'প্রতারণা', difficulty: 'কঠিন',
    locationBn: 'শম্ভুনাথ এলাকা, ক্লিনিক', dateBn: '০৯ এপ্রিল, বিকাল ০৪:২০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'সুবোধ মল্লিক (৬৪)', hookBn: 'জীবিত মানুষকে মৃত দেখিয়ে বিমা দাবি তোলার ছক।',
    culpritName: 'ডা. প্রীতম ঘোষ', culpritRole: 'ক্লিনিক মালিক', motiveBn: 'কমিশনের বিনিময়ে জাল সনদ তৈরি।',
    keyClueBn: 'দুই রকমের সই', keyClueNoteBn: 'সার্টিফিকেটে তারিখের হেরফের।', secondClueBn: 'পেনড্রাইভ ফাইল',
    witnessName: 'রিনা মণ্ডল', witnessRole: 'ল্যাব টেকনিশিয়ান'
  },
  {
    number: 63, chapterId: 7, titleBn: 'রক্তব্যাংকের হিসাব', titleEn: 'Blood Bank Ledger', category: 'প্রতারণা', difficulty: 'মধ্যম',
    locationBn: 'হাওড়া, মেডিকেল সেন্টার', dateBn: '১২ এপ্রিল, রাত ০৮:৪০', backdrop: 'sceneHowrah', weatherEffect: 'drizzle',
    victimBn: 'কৌশিক দে (৩৪)', hookBn: 'গুরুত্বপূর্ণ নেগেটিভ গ্রুপের রক্তের ব্যাগ হঠাৎ গায়েব।',
    culpritName: 'সুশান্ত পাল', culpritRole: 'স্টোর ইনচার্জ', motiveBn: 'কালোবাজারে বিক্রি।',
    keyClueBn: 'কুলিং বক্সের রসিদ', keyClueNoteBn: 'বাইরের অ্যাম্বুলেন্সে পাঠানো হয়েছে।', secondClueBn: 'তাপমাত্রার লগ',
    witnessName: 'ডা. মীরা সেন', witnessRole: 'অধীক্ষক'
  },
  {
    number: 64, chapterId: 7, titleBn: 'অপারেশন থিয়েটারের আলো', titleEn: 'Light of the Operating Theatre', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'দুর্গাপুর, বেসরকারি হাসপাতাল', dateBn: '১৫ এপ্রিল, রাত ১১:২০', backdrop: 'sceneStudy', weatherEffect: 'fog',
    victimBn: 'ডা. অনিন্দ্য বসু (৪৫)', hookBn: 'অস্ত্রোপচারের আগে অক্সিজেন লাইনের ভালভ ইচ্ছাকৃতভাবে বদলানো হয়।',
    culpritName: 'ডা. অর্ণব সেন', culpritRole: 'সহকর্মী সার্জন', motiveBn: 'পেশাগত শত্রুতা ও গবেষণার চুরি।',
    keyClueBn: 'ভালভের তেল', keyClueNoteBn: 'ভুল সিলিন্ডার জোড়া দেওয়া হয়েছে।', secondClueBn: 'লগবুক এন্ট্রি',
    witnessName: 'সুমনা পাল', witnessRole: 'অ্যানেস্থেটিস্ট'
  },
  {
    number: 65, chapterId: 7, titleBn: 'ওষুধের ল্যাবে আগুন', titleEn: 'Fire in the Pharma Lab', category: 'ব্ল্যাকমেইল', difficulty: 'কঠিন',
    locationBn: 'কল্যাণী শিল্পাঞ্চল', dateBn: '১৮ এপ্রিল, রাত ০১:১৫', backdrop: 'heroKolkataNoir', weatherEffect: 'rain',
    victimBn: 'সুপর্ণা ঘোষ (৩৭)', hookBn: 'নতুন ওষুধের ক্ষতিকর রিপোর্ট প্রকাশের রাতেই ল্যাবে আগুন লাগে।',
    culpritName: 'নীরজ আগরওয়াল', culpritRole: 'ল্যাব ডিরেক্টর', motiveBn: 'লাইসেন্স বাঁচাতে ফাইল পোড়ানো।',
    keyClueBn: 'থিনার বোতল', keyClueNoteBn: 'শর্ট সার্কিট নয়—ইচ্ছাকৃত অগ্নিসংযোগ।', secondClueBn: 'পোড়া হার্ডডিস্ক',
    witnessName: 'সৌরভ দাস', witnessRole: 'নিরাপত্তা কর্মী'
  },
  {
    number: 66, chapterId: 7, titleBn: 'পুরোনো অ্যাম্বুলেন্সের চাবি', titleEn: 'Key of the Old Ambulance', category: 'চুরি', difficulty: 'সহজ',
    locationBn: 'আলিপুর, নার্সিংহোম', dateBn: '২১ এপ্রিল, ভোর ০৪:৩০', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'রমেন দাস (৪৬)', hookBn: 'জরুরি ওষুধ নিয়ে অ্যাম্বুলেন্সটি গ্যারেজ থেকে উধাও।',
    culpritName: 'বাপ্পা হালদার', culpritRole: 'ড্রাইভার', motiveBn: 'চড়া দামে ওষুধ পাচার।',
    keyClueBn: 'ডুপ্লিকেট চাবি', keyClueNoteBn: 'বাপ্পার লকার থেকে উদ্ধার।', secondClueBn: 'ফুয়েল স্লিপ',
    witnessName: 'পার্থ মণ্ডল', witnessRole: 'গার্ড'
  },
  {
    number: 67, chapterId: 7, titleBn: 'ঘুমের ওষুধের ফর্মুলা', titleEn: 'Formula of the Sedative', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'মধ্যম',
    locationBn: 'সল্টলেক, গবেষণাগার', dateBn: '২৪ এপ্রিল, সন্ধ্যা ০৬:৫০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'ডা. তনুশ্রী রায় (৪১)', hookBn: 'তাঁর অনুপস্থিতিতেই গবেষণাগার থেকে সরানো হয়েছে পরীক্ষামূলক ওষুধ।',
    culpritName: 'সুদীপ দত্ত', culpritRole: 'গবেষণা সহকারী', motiveBn: 'অন্য কোম্পানির কাছে ফর্মুলা বিক্রি।',
    keyClueBn: 'বায়োমেট্রিক লগ', keyClueNoteBn: 'রাত ৯টার পর সুদীপের ফিঙ্গারপ্রিন্ট।', secondClueBn: 'ফাঁকা ভায়াল',
    witnessName: 'সোহম রায়', witnessRole: 'কেমিস্ট'
  },
  {
    number: 68, chapterId: 7, titleBn: 'রিসেপশনের গোপন রেজিস্টার', titleEn: 'Secret Register at Reception', category: 'পরিচয় রহস্য', difficulty: 'মধ্যম',
    locationBn: 'শিলিগুড়ি, হিল ভিউ ক্লিনিক', dateBn: '২৭ এপ্রিল, রাত ১০:০০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'অজ্ঞাতপরিচয় রোগী', hookBn: 'রোগীর আসল নাম লুকিয়ে ভিন্ন নামে ভর্তি করা হয়েছিল।',
    culpritName: 'অজয় ছেত্রী', culpritRole: 'রিসেপশন ম্যানেজার', motiveBn: 'পলাতক অপরাধীকে আশ্রয় দেওয়া।',
    keyClueBn: 'হোয়াইটনারের নিচে নাম', keyClueNoteBn: 'আসল ঠিকানাটি ঢাকা পড়েছে।', secondClueBn: 'টেলিফোন ডিরেক্টরি',
    witnessName: 'রিনা লামা', witnessRole: 'নার্স'
  },
  {
    number: 69, chapterId: 7, titleBn: 'অদৃশ্য এক্স-রে রিপোর্ট', titleEn: 'Vanishing X-Ray Report', category: 'পারিবারিক গোপনীয়তা', difficulty: 'কঠিন',
    locationBn: 'বরানগর, ডায়াগনস্টিক সেন্টার', dateBn: '৩০ এপ্রিল, দুপুর ০১:১০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'মধুসূদন পাল (৬৯)', hookBn: 'রিপোর্ট বদলে যাওয়ায় চিকিৎসার পুরো দিক পাল্টে যায়।',
    culpritName: 'দীপ্তি পাল', culpritRole: 'বৌমা', motiveBn: 'সম্পত্তি হস্তান্তর ত্বরান্বিত করা।',
    keyClueBn: 'ভিন্ন রোগীর ফিল্ম', keyClueNoteBn: 'বারকোড মধুসূদনের সাথে মেলে না।', secondClueBn: 'পেমেন্ট রসিদ',
    witnessName: 'অমল দাস', witnessRole: 'টেকনিশিয়ান'
  },
  {
    number: 70, chapterId: 7, titleBn: 'বন্ধ ওয়ার্ডের শেষ চিঠি', titleEn: 'Final Note from the Closed Ward', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'বহরমপুর, মানসিক হাসপাতাল', dateBn: '০৩ মে, রাত ১১:৪৫', backdrop: 'sceneHowrah', weatherEffect: 'rain',
    victimBn: 'অভীক সেন (৩৫)', hookBn: 'একটি চিরকুটে লেখা ছিল "আমি পাগল নই—আমাকে এখানে আটকে রাখা হয়েছে।"',
    culpritName: 'সুরজিৎ সেন', culpritRole: 'বড় ভাই', motiveBn: 'পৈতৃক ব্যবসা এককভাবে দখল করা।',
    keyClueBn: 'জাল মেডিকেল বোর্ড নথি', keyClueNoteBn: 'স্বাক্ষরগুলো স্ক্যান করে বসানো।', secondClueBn: 'পিতলের চাবি',
    witnessName: 'ডা. রুমা রায়', witnessRole: 'মনোবিদ'
  },

  // Chapter 8: রাজনৈতিক ষড়যন্ত্র (Cases 071 - 080)
  {
    number: 71, chapterId: 8, titleBn: 'ডালহৌসির লাল ফাইল', titleEn: 'The Red File of Dalhousie', category: 'ব্ল্যাকমেইল', difficulty: 'কঠিন',
    locationBn: 'ডালহৌসি, পুরোনো সচিবালয় গলি', dateBn: '০৬ মে, সন্ধ্যা ০৬:৪০', backdrop: 'heroKolkataNoir', weatherEffect: 'drizzle',
    victimBn: 'সুভাষ চন্দ্র কর (৫৭), আমলা', hookBn: 'অবসরের আগের দিন তাঁর দফতর থেকে নিখোঁজ হলো একটি গোপন লাল ফাইল।',
    culpritName: 'প্রবীর চ্যাটার্জি', culpritRole: 'অফিস সচিব', motiveBn: 'টেন্ডার কেলেঙ্কারির তথ্য পাচার।',
    keyClueBn: 'ফটোকপির টোনার দাগ', keyClueNoteBn: 'রাতে গোপনে কপি করা হয়েছে।', secondClueBn: 'লকারের চাবি',
    witnessName: 'মৌমিতা রায়', witnessRole: 'স্টেনোগ্রাফার'
  },
  {
    number: 72, chapterId: 8, titleBn: 'ভোটকেন্দ্রের অন্ধকার রাত', titleEn: 'Dark Night at the Polling Hall', category: 'প্রতারণা', difficulty: 'কঠিন',
    locationBn: 'বারাসাত, কমিউনিটি হল', dateBn: '০৯ মে, রাত ১১:০০', backdrop: 'sceneHowrah', weatherEffect: 'rain',
    victimBn: 'কমল দাস (৪৫), পর্যবেক্ষক', hookBn: 'সিল-করা নথির বাক্সে পাওয়া গেল খোলা তালা।',
    culpritName: 'সমীর সাহা', culpritRole: 'স্থানীয় কর্মকর্তা', motiveBn: 'হিসাবের নথি পরিবর্তন।',
    keyClueBn: 'নকল সিলমোহর', keyClueNoteBn: 'গালের মোমে ভিন্ন চিহ্ন।', secondClueBn: 'ভিজিটরস বুক',
    witnessName: 'দীপক রায়', witnessRole: 'প্রহরী'
  },
  {
    number: 73, chapterId: 8, titleBn: 'আলিপুরের গোপন বৈঠক', titleEn: 'Secret Meeting in Alipore', category: 'ব্ল্যাকমেইল', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'আলিপুর, বাগানবাড়ি', dateBn: '১২ মে, রাত ১০:৩০', backdrop: 'sceneStudy', weatherEffect: 'fog',
    victimBn: 'অনির্বাণ মুখার্জি (৫০)', hookBn: 'বৈঠকের ছবি ফাঁস হওয়ায় পুরো শহরে তীব্র চাঞ্চল্য।',
    culpritName: 'সৌমেন্দু দত্ত', culpritRole: 'ব্যক্তিগত সহকারী', motiveBn: 'প্রতিপক্ষের কাছ থেকে মোটা অঙ্ক নেওয়া।',
    keyClueBn: 'গোপন ক্যামেরার লেন্স', keyClueNoteBn: 'ফুলদানির পাশে লুকানো ছিল।', secondClueBn: 'গেট লগ',
    witnessName: 'অদিতি রায়', witnessRole: 'ম্যানেজার'
  },
  {
    number: 74, chapterId: 8, titleBn: 'হাওড়া শিল্পাঞ্চলের ধর্মঘট', titleEn: 'Strike at Howrah Foundry', category: 'হত্যা রহস্য', difficulty: 'কঠিন',
    locationBn: 'লিলুয়া, পুরোনো কারখানা', dateBn: '১৫ মে, রাত ০৯:১০', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'নরেন্দ্র মাঝি (৪৩), শ্রমিক নেতা', hookBn: 'সমঝোতার আগের রাতে কারখানার গেটে হামলা।',
    culpritName: 'অশোক আগরওয়াল', culpritRole: 'কারখানা ম্যানেজার', motiveBn: 'শ্রমিক চুক্তি বানচাল করা।',
    keyClueBn: 'লোহার পাইপের রঙ', keyClueNoteBn: 'ম্যানেজারের গুদামের সাথে মেলে।', secondClueBn: 'ভাঙা চশমা',
    witnessName: 'রফিক শেখ', witnessRole: 'শ্রমিক'
  },
  {
    number: 75, chapterId: 8, titleBn: 'হলদিয়া বন্দরের কন্টেইনার', titleEn: 'Container at Haldia Port', category: 'চুরি', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'হলদিয়া বন্দর এলাকা', dateBn: '১৮ মে, রাত ১২:১৫', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'বিনোদ সেন (৪৮)', hookBn: 'সিল-করা কন্টেইনারে যন্ত্রপাতির বদলে পাওয়া গেল বালি।',
    culpritName: 'রাকেশ শর্মা', culpritRole: 'শিপিং এজেন্ট', motiveBn: 'ভুয়ো বিলিং ও পাচার।',
    keyClueBn: 'ভুয়ো ইনভয়েস কোড', keyClueNoteBn: 'বন্দর ছাড়পত্রটি জাল।', secondClueBn: 'কাটা স্টিল লক',
    witnessName: 'তাপস মণ্ডল', witnessRole: 'ক্রেন অপারেটর'
  },
  {
    number: 76, chapterId: 8, titleBn: 'টেন্ডারের চুরির রাত', titleEn: 'Night of the Stolen Tender', category: 'প্রতারণা', difficulty: 'মধ্যম',
    locationBn: 'বিধাননগর, পৌর ভবন', dateBn: '২১ মে, সন্ধ্যা ০৭:৩০', backdrop: 'heroKolkataNoir', weatherEffect: 'calm',
    victimBn: 'অনন্যা কর (৩৮)', hookBn: 'সিলগালা খাম খোলার আগেই প্রতিদ্বন্দ্বী দরপত্র ফাঁস।',
    culpritName: 'বিপিন দাস', culpritRole: 'কেরানি', motiveBn: 'টাকার বিনিময়ে খামের তথ্য জানানো।',
    keyClueBn: 'বাষ্পে খোলা গাম', keyClueNoteBn: 'খামের কোণায় ভিজা ভাব।', secondClueBn: 'মোবাইল বিল',
    witnessName: 'শ্রীপর্ণা সেন', witnessRole: 'অফিসার'
  },
  {
    number: 77, chapterId: 8, titleBn: 'জমি অধিগ্রহণের দলিল', titleEn: 'Land Acquisition Deed', category: 'পারিবারিক গোপনীয়তা', difficulty: 'কঠিন',
    locationBn: 'রাজারহাট', dateBn: '২৪ মে, দুপুর ০২:১৫', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'গোপাল মণ্ডল (৬১)', hookBn: 'ক্ষতিপূরণের মূল দলিল জমা দেওয়ার আগেই উধাও।',
    culpritName: 'সুবীর ব্যানার্জি', culpritRole: 'দালাল', motiveBn: 'অল্প দামে জমি কিনে নেওয়া।',
    keyClueBn: 'কালি-মোছা নকল দলিল', keyClueNoteBn: 'দাগ নম্বর ঘষে বদলানো।', secondClueBn: 'রেজিস্ট্রি রসিদ',
    witnessName: 'মালা মণ্ডল', witnessRole: 'কৃষক স্ত্রী'
  },
  {
    number: 78, chapterId: 8, titleBn: 'প্রেস ক্লাবের গোপন টেপ', titleEn: 'Secret Tape of the Press Club', category: 'ব্ল্যাকমেইল', difficulty: 'মধ্যম',
    locationBn: 'ময়দান, প্রেস ক্লাব', dateBn: '২৭ মে, সন্ধ্যা ০৬:২০', backdrop: 'heroKolkataNoir', weatherEffect: 'drizzle',
    victimBn: 'অরিন্দম ঘোষ (৪৪), সম্পাদক', hookBn: 'সাক্ষাৎকারের আসল টেপ বদলে ভুয়ো অংশ প্রচার।',
    culpritName: 'রোহিত পাল', culpritRole: 'ভিডিও এডিটর', motiveBn: 'বিরোধী শিবিরের অর্থায়ন।',
    keyClueBn: 'টাইমকোড গ্যাপ', keyClueNoteBn: 'তিন মিনিট অডিও কেটে বাদ দেওয়া।', secondClueBn: 'মাইক কার্ড',
    witnessName: 'পিয়ালী দাস', witnessRole: 'রিপোর্টার'
  },
  {
    number: 79, chapterId: 8, titleBn: 'বন্যার ত্রাণ তহবিল', titleEn: 'Flood Relief Fund', category: 'প্রতারণা', difficulty: 'কঠিন',
    locationBn: 'মালদা, পুরোনো গুদাম', dateBn: '৩০ মে, সকাল ০৯:৩০', backdrop: 'sceneHowrah', weatherEffect: 'rain',
    victimBn: 'আলি হোসেন (৪৯)', hookBn: 'কাগজে-কলমে ত্রাণ বিলি হলেও গুদাম সম্পূর্ণ ফাঁকা।',
    culpritName: 'পরিমল রায়', culpritRole: 'গুদাম তত্ত্বাবধায়ক', motiveBn: 'চাল ও ত্রিপল খোলা বাজারে বিক্রি।',
    keyClueBn: 'ভুয়ো স্বাক্ষরের তালিকা', keyClueNoteBn: 'একই হাতের লেখায় ৪০টি নাম।', secondClueBn: 'ট্রাকের চালান',
    witnessName: 'সুমিত্রা দেবী', witnessRole: 'স্বেচ্ছাসেবক'
  },
  {
    number: 80, chapterId: 8, titleBn: 'শেষ সংবাদ সম্মেলন', titleEn: 'The Final Press Conference', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'ভবানীপুর', dateBn: '০২ জুন, রাত ০৮:৩০', backdrop: 'heroKolkataNoir', weatherEffect: 'rain',
    victimBn: 'সিদ্ধার্থ মুখার্জি (৫৩)', hookBn: 'গুরুত্বপূর্ণ তথ্য প্রকাশের ঠিক আগে মঞ্চের আলো নিভে যায়।',
    culpritName: 'দিলীপ রায়', culpritRole: 'নিরাপত্তা প্রধান', motiveBn: 'ষড়যন্ত্রের মূল প্রমাণ গোপন করা।',
    keyClueBn: 'ফিউজ বক্সের চাবি', keyClueNoteBn: 'আলো নেভার আগে দিলীপ সেখানে ছিলেন।', secondClueBn: 'অডিও রেকর্ডার',
    witnessName: 'সৌমিলী রায়', witnessRole: 'সাংবাদিক'
  },

  // Chapter 9: অতীতের অসমাপ্ত খুন (Cases 081 - 090)
  {
    number: 81, chapterId: 9, titleBn: 'দার্জিলিংয়ের কুয়াশাচ্ছন্ন কেবিন', titleEn: 'Misty Cabin of Darjeeling', category: 'হত্যা রহস্য', difficulty: 'কঠিন',
    locationBn: 'দার্জিলিং, চা-বাগান বাংলো', dateBn: '০৫ জুন, রাত ১১:০০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'এডওয়ার্ড ব্যানার্জি (৬৭)', hookBn: 'পনেরো বছর আগের একটি অসমাপ্ত ফাইল আবার খোলা হয়েছে।',
    culpritName: 'নিলয় লামা', culpritRole: 'ম্যানেজার', motiveBn: 'বাগান দখলের পুরোনো ষড়যন্ত্র।',
    keyClueBn: 'পুরোনো টেলিগ্রাম', keyClueNoteBn: 'ঘটনার রাতেই পাঠানো জরুরি বার্তা।', secondClueBn: 'পিতলের বেল',
    witnessName: 'রোজমেরি গোমেজ', witnessRole: 'গৃহপরিচারিকা'
  },
  {
    number: 82, chapterId: 9, titleBn: 'আসানসোলের বন্ধ কয়লা খনি', titleEn: 'Closed Coal Mine of Asansol', category: 'ঐতিহাসিক রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'আসানসোল, পরিত্যক্ত খনি', dateBn: '০৮ জুন, বিকাল ০৪:০০', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'মহাদেব মণ্ডল (৫৫)', hookBn: 'ধস নামার আড়ালে চাপা পড়েছিল একটি পরিকল্পিত অপরাধ।',
    culpritName: 'রামপ্রসাদ তিওয়ারি', culpritRole: 'ঠিকাদার', motiveBn: 'নিরাপত্তা ত্রুটি ঢাকতে সাক্ষী সরানো।',
    keyClueBn: 'পোড়া ল্যাম্পের ট্যাগ', keyClueNoteBn: 'নিষিদ্ধ এলাকায় প্রবেশের প্রমাণ।', secondClueBn: 'খনি মানচিত্র',
    witnessName: 'ভীম বাউরি', witnessRole: 'প্রাক্তন শ্রমিক'
  },
  {
    number: 83, chapterId: 9, titleBn: '১৯৯৯ সালের শেষ চিঠি', titleEn: 'Last Letter of 1999', category: 'পারিবারিক গোপনীয়তা', difficulty: 'মধ্যম',
    locationBn: 'উত্তরপাড়া, পুরোনো বাড়ি', dateBn: '১১ জুন, সন্ধ্যা ০৬:১৫', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'কিরণময়ী দেবী (৭১)', hookBn: 'দেয়ালের ফাটল সারাতে গিয়ে বেরিয়ে এল ২৫ বছর আগের স্বীকারোক্তি।',
    culpritName: 'অলোক মিত্র', culpritRole: 'ছেলে', motiveBn: 'পুরোনো ঋণের দায় এড়াতে মিথ্যা সাক্ষ্য।',
    keyClueBn: 'হলুদ খাম', keyClueNoteBn: 'খামের গায়ে অলোকের হাতের লেখা।', secondClueBn: 'পুরোনো চাবি',
    witnessName: 'সুমিতা মিত্র', witnessRole: 'নাতনি'
  },
  {
    number: 84, chapterId: 9, titleBn: 'শিলিগুড়ির রাত্রি-বাস', titleEn: 'Night Bus of Siliguri', category: 'নিখোঁজ ব্যক্তি', difficulty: 'কঠিন',
    locationBn: 'শিলিগুড়ি, তেনজিং নোরগে টার্মিনাস', dateBn: '১৪ জুন, রাত ০১:২০', backdrop: 'sceneHowrah', weatherEffect: 'fog',
    victimBn: 'তপন রায় (৪০)', hookBn: 'দশ বছর আগে বাস থেকে নেমে নিখোঁজ হওয়া ব্যক্তির ব্যাগ এখন ফিরে এসেছে।',
    culpritName: 'প্রদীপ ঘোষ', culpritRole: 'কন্ডাক্টর', motiveBn: 'ভুলবশত ব্যাগ আটকে রাখা ও ভয়।',
    keyClueBn: 'হালকা রঙের লাগেজ ট্যাগ', keyClueNoteBn: 'বাসের নাম্বার মিলে গেছে।', secondClueBn: 'টিকিটের গোছা',
    witnessName: 'দীপা রায়', witnessRole: 'স্ত্রী'
  },
  {
    number: 85, chapterId: 9, titleBn: 'পুরোনো থিয়েটারের কঙ্কাল', titleEn: 'Skeleton Under the Stage', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'হাতিবাগান, বন্ধ মঞ্চ', dateBn: '১৭ জুন, রাত ০৯:০০', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'অজ্ঞাত শিল্পী (১৯৮৮)', hookBn: 'সংস্কার কাজের সময় মঞ্চের নিচ থেকে উদ্ধার পুরোনো ঘড়ি ও চুড়ি।',
    culpritName: 'মলয় দত্ত', culpritRole: 'প্রাক্তন ম্যানেজার', motiveBn: 'ব্যর্থ প্রণয় ও প্রতিশোধ।',
    keyClueBn: 'খোদাই-করা চুড়ি', keyClueNoteBn: 'মলয়ের স্ত্রীর নামে খোদাই।', secondClueBn: 'মঞ্চের পুরোনো টিকিট',
    witnessName: 'সুজাতা দেবী', witnessRole: 'প্রবীণ অভিনেত্রী'
  },
  {
    number: 86, chapterId: 9, titleBn: 'কালিম্পংয়ের অসম্পূর্ণ ছবি', titleEn: 'Unfinished Painting of Kalimpong', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'মধ্যম',
    locationBn: 'কালিম্পং, হিলটপ স্টুডিও', dateBn: '২০ জুন, সকাল ০৭:৩০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'কবিরাজ সেন (৫৮)', hookBn: 'অসম্পূর্ণ ছবিতে আঁকা ছিল একজন অচেনা মানুষের মুখ।',
    culpritName: 'অরুণ শেরপা', culpritRole: 'কেয়ারটেকার', motiveBn: 'ছবিতে লুকানো অপরাধীর পরিচয় ঢাকতে।',
    keyClueBn: 'ওভারপেইন্ট করা স্তর', keyClueNoteBn: 'আসল মুখের ছায়া রঙের নিচে।', secondClueBn: 'প্যালেট নাইফ',
    witnessName: 'ললিতা রাই', witnessRole: 'প্রতিবেশী'
  },
  {
    number: 87, chapterId: 9, titleBn: 'বোলপুরের শুকনো কুয়ো', titleEn: 'The Dry Well of Bolpur', category: 'ঐতিহাসিক রহস্য', difficulty: 'কঠিন',
    locationBn: 'বোলপুর, পরিত্যক্ত বাগান', dateBn: '২৩ জুন, বিকাল ০৫:০০', backdrop: 'sceneGhat', weatherEffect: 'calm',
    victimBn: 'সুধীর হালদার (১৯৯৫)', hookBn: 'কুয়োর পাথরের নিচে চাপা থাকা পুরোনো বন্দুকের খোল।',
    culpritName: 'রঘুনাথ দাস', culpritRole: 'জমিদারের প্রাক্তন লাঠিয়াল', motiveBn: 'জমির সীমানার বিবাদ।',
    keyClueBn: 'কার্তুজের খোল', keyClueNoteBn: 'লাইসেন্স নম্বর রঘুনাথের সাথে মেলে।', secondClueBn: 'ভাঙা লাঠি',
    witnessName: 'মাধব ঘোষ', witnessRole: 'বৃদ্ধ গ্রামবাসী'
  },
  {
    number: 88, chapterId: 9, titleBn: 'সাতাত্তরের রেল দুর্ঘটনা', titleEn: 'The 1977 Rail Mystery', category: 'ঐতিহাসিক রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'খড়্গপুর, পুরোনো ইয়ার্ড', dateBn: '২৬ জুন, রাত ১০:৪০', backdrop: 'sceneHowrah', weatherEffect: 'drizzle',
    victimBn: 'রবীন্দ্রনাথ কর (তৎকালীন স্টেশন অফিসার)', hookBn: 'দুর্ঘটনার আসল সিগন্যাল লগবুকটি এতদিন লুকানো ছিল।',
    culpritName: 'বিশ্বজিৎ সেন', culpritRole: 'অবসরপ্রাপ্ত সিগন্যালম্যান', motiveBn: 'নিজের ভুল চাপিয়ে দিতে লগ বদলানো।',
    keyClueBn: 'দ্বৈত সিগন্যাল এন্ট্রি', keyClueNoteBn: 'রাত ১১:৪০-এর সময় কাটাকুটি।', secondClueBn: 'রেল ঘড়ি',
    witnessName: 'সুকুমার কর', witnessRole: 'অফিসারের ছেলে'
  },
  {
    number: 89, chapterId: 9, titleBn: 'পোড়া লাইব্রেরির ফাইল', titleEn: 'Files of the Burnt Library', category: 'চুরি', difficulty: 'মধ্যম',
    locationBn: 'শ্রীরামপুর, পুরোনো পাঠাগার', dateBn: '২৯ জুন, সন্ধ্যা ০৬:০০', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'কালিদাস রায় (৭৫)', hookBn: 'বিশ বছর আগের আগুনে পুড়ে যাওয়ার কথা থাকলেও আসল বইগুলো চুরি হয়েছিল।',
    culpritName: 'হরিপ্রসাদ ঘোষ', culpritRole: 'প্রাক্তন গ্রন্থাগারিক', motiveBn: 'বিদেশে নিলামে বিক্রি।',
    keyClueBn: 'অক্ষত ক্যাটালগ কার্ড', keyClueNoteBn: 'পোড়া গন্ধহীন বাক্সে গোপন ঠিকানা।', secondClueBn: 'টিন বাক্স',
    witnessName: 'মঞ্জু ঘোষ', witnessRole: 'পাঠিকা'
  },
  {
    number: 90, chapterId: 9, titleBn: 'পুরোনো পকেট ঘড়ির গোপন কথা', titleEn: 'Secret of the Antique Watch', category: 'পারিবারিক গোপনীয়তা', difficulty: 'কঠিন',
    locationBn: 'কলকাতা, কলেজ স্কয়ার', dateBn: '০২ জুলাই, রাত ০৮:১৫', backdrop: 'heroKolkataNoir', weatherEffect: 'rain',
    victimBn: 'অবিনাশ সেন (১৯৯২)', hookBn: 'ঘড়ির ঢাকনার ভেতরে খোদাই করা একটি অসম্পূর্ণ নাম ও তারিখ।',
    culpritName: 'জগদীশ রায়', culpritRole: 'পুরোনো অংশীদার', motiveBn: 'দশক পুরোনো বিশ্বাসঘাতকতা।',
    keyClueBn: 'খোদাই করা আদ্যক্ষর', keyClueNoteBn: 'J.R. — ১৮/০৯/৯২ স্পষ্ট লেখা।', secondClueBn: 'চেইনের টুকরো',
    witnessName: 'নীলিমা সেন', witnessRole: 'পরিবারের সদস্য'
  },

  // Chapter 10: শেষ সাক্ষী (Cases 091 - 100)
  {
    number: 91, chapterId: 10, titleBn: 'সংকেতের পুরোনো ফাইল', titleEn: 'Sanket’s Old File', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'কঠিন',
    locationBn: 'কলেজ স্ট্রিট, সংকেতের চেম্বার', dateBn: '০৫ জুলাই, রাত ১১:০০', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'অমীমাংসিত মামলা ২০১৮', hookBn: 'সংকেতের নিজের টেবিলেই কেউ রেখে গেল তাঁর প্রথম অমীমাংসিত মামলার হারানো পৃষ্ঠা।',
    culpritName: 'অনুপম বসু', culpritRole: 'প্রাক্তন সহকর্মী', motiveBn: 'পুরোনো ভুলের প্রতিশোধ।',
    keyClueBn: 'টাইপরাইটারের দাগ', keyClueNoteBn: 'চিঠির ফন্ট পুলিশের পুরোনো মেশিনের।', secondClueBn: 'খামের নীল সিল',
    witnessName: 'ইন্সপেক্টর রজত দে', witnessRole: 'পুলিশ কর্মকর্তা'
  },
  {
    number: 92, chapterId: 10, titleBn: 'রাত দুটোর ঘণ্টা', titleEn: 'The 2 AM Bell', category: 'ব্ল্যাকমেইল', difficulty: 'কঠিন',
    locationBn: 'উত্তর কলকাতা, ঘড়িঘর', dateBn: '০৮ জুলাই, রাত ০২:০০', backdrop: 'heroKolkataNoir', weatherEffect: 'fog',
    victimBn: 'প্রধান সাক্ষী সুজিত', hookBn: 'ঘণ্টাধ্বনির সাথে সাথেই সাক্ষীর নিরাপত্তা বলয় ভেঙে পড়ে।',
    culpritName: 'তাপস মিত্র', culpritRole: 'তথ্য ফাঁসকারী', motiveBn: 'চক্রের মূল হোতাকে বাঁচানো।',
    keyClueBn: 'সিঁড়ির ভেজা ছাপ', keyClueNoteBn: 'রাত ১:৫০-এ ঘড়িঘরে প্রবেশ।', secondClueBn: 'কাটা তার',
    witnessName: 'অভিজিৎ রায়', witnessRole: 'নিরাপত্তা কর্মী'
  },
  {
    number: 93, chapterId: 10, titleBn: 'সাক্ষী সুরক্ষা গৃহ', titleEn: 'The Safe House', category: 'নিখোঁজ ব্যক্তি', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'বারুইপুর, গোপন বাড়ি', dateBn: '১১ জুলাই, রাত ০৯:৪০', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'অনন্যা দাস', hookBn: 'পুলিশের পাহারা থাকা সত্ত্বেও প্রধান সাক্ষী নিখোঁজ।',
    culpritName: 'কবিরুল শেখ', culpritRole: 'ভুয়ো ডেলিভারি কর্মী', motiveBn: 'ভেতরের সংকেত পেয়ে সাক্ষী সরানো।',
    keyClueBn: 'ফুড বক্সের স্টিকার', keyClueNoteBn: 'ভুয়ো রেস্তোরাঁর নম্বর।', secondClueBn: 'খোলা পিছনের গেট',
    witnessName: 'মনোজ বসু', witnessRole: 'সাব-ইন্সপেক্টর'
  },
  {
    number: 94, chapterId: 10, titleBn: 'সাদা খামের সাক্ষ্য', titleEn: 'Testimony in the White Envelope', category: 'প্রতারণা', difficulty: 'কঠিন',
    locationBn: 'হাইকোর্ট চত্বর, কলকাতা', dateBn: '১৪ জুলাই, দুপুর ১২:৩০', backdrop: 'heroKolkataNoir', weatherEffect: 'calm',
    victimBn: 'বিচারিক নথি #৪০৯', hookBn: 'শুনানির আগে সাদা খামের ভেতরের আসল হলফনামা বদলে ফেলা হয়েছে।',
    culpritName: 'বিনয় রায়', culpritRole: 'মহুরি', motiveBn: 'আদালতের নথি পাল্টে রায় প্রভাবিত করা।',
    keyClueBn: 'ভিন্ন স্ট্যাপলের দাগ', keyClueNoteBn: 'দুবার খুলে আটকানোর চিহ্ন।', secondClueBn: 'কালির দাগ',
    witnessName: 'ব্যারিস্টার দত্ত', witnessRole: 'আইনজীবী'
  },
  {
    number: 95, chapterId: 10, titleBn: 'বৃষ্টির রাতে দুই ছায়া', titleEn: 'Two Shadows in the Rain', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'শিবপুর ঘাট, হাওড়া', dateBn: '১৭ জুলাই, রাত ১১:২০', backdrop: 'sceneGhat', weatherEffect: 'rain',
    victimBn: 'সমরেশ ঘোষ (৫১)', hookBn: 'একটি ছাতা ও একটি ভাঙা লাঠি রেখে দুজনেই কুয়াশায় মিশে যান।',
    culpritName: 'রঞ্জিত পাল', culpritRole: 'পুরোনো শত্রু', motiveBn: 'সাক্ষী সরিয়ে ২০১৮ সালের কেস চিরতরে বন্ধ করা।',
    keyClueBn: 'ভাঙা ছাতার শিক', keyClueNoteBn: 'শিকে লেগে থাকা কাপড়ের রঙ।', secondClueBn: 'ভেজা বালি',
    witnessName: 'অমূল্য মাঝি', witnessRole: 'নৌকাচালক'
  },
  {
    number: 96, chapterId: 10, titleBn: 'অদৃশ্য তৃতীয় ব্যক্তি', titleEn: 'The Invisible Third Man', category: 'পরিচয় রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'পার্ক স্ট্রিট, পুরোনো হোটেল', dateBn: '২০ জুলাই, রাত ১০:১৫', backdrop: 'sceneStudy', weatherEffect: 'calm',
    victimBn: 'হোটেল রুম ৩০৩', hookBn: 'সিসিটিভিতে দুজন ঢুকলেও বেরিয়েছেন তিনজন।',
    culpritName: 'রাহুল বসু (ছদ্মবেশী)', culpritRole: 'ষড়যন্ত্রের মধ্যস্থতাকারী', motiveBn: 'ওয়েটারের পোশাক পরে নজর এড়ানো।',
    keyClueBn: 'অতিরিক্ত ট্রে-ক্লথ', keyClueNoteBn: 'ক্লথের নিচে লুকানো নকল চাবি।', secondClueBn: 'কিচেন পাস',
    witnessName: 'সুমন কর', witnessRole: 'ম্যানেজার'
  },
  {
    number: 97, chapterId: 10, titleBn: 'ভাঙা কাঁচের সাক্ষী', titleEn: 'Witness of Shattered Glass', category: 'হত্যা রহস্য', difficulty: 'কঠিন',
    locationBn: 'সেন্ট্রাল অ্যাভিনিউ', dateBn: '২৩ জুলাই, রাত ০৮:৫০', backdrop: 'heroKolkataNoir', weatherEffect: 'drizzle',
    victimBn: 'দেবব্রত সেন', hookBn: 'ঘটনার একমাত্র প্রমাণ একটি ভাঙা গাড়ির আয়না।',
    culpritName: 'সৌরভ বণিক', culpritRole: 'ব্যবসায়ী', motiveBn: 'সাক্ষীর ওপর গাড়ি চালিয়ে ভয় দেখানো।',
    keyClueBn: 'নীল রঙের আঁচড়', keyClueNoteBn: 'সৌরভের গাড়ির বাম্পারের সাথে মেলে।', secondClueBn: 'ভাঙা হেডলাইট কাঁচ',
    witnessName: 'নরেন দাস', witnessRole: 'ট্রাম চালক'
  },
  {
    number: 98, chapterId: 10, titleBn: 'গোপন কোডের শেষ অধ্যায়', titleEn: 'Final Chapter of the Code', category: 'মনস্তাত্ত্বিক রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'নিউ টাউন, ডেটা সেন্টার', dateBn: '২৬ জুলাই, রাত ১২:০০', backdrop: 'heroKolkataNoir', weatherEffect: 'calm',
    victimBn: 'মাস্টার ফাইল', hookBn: 'সবকটি কেসের যোগসূত্র লুকানো একটি এনক্রিপ্টেড ফোল্ডারে।',
    culpritName: 'সায়ন্তন দে', culpritRole: 'সিস্টেম আর্কিটেক্ট', motiveBn: 'পুরোনো সিন্ডিকেটের পরিচয় রক্ষা।',
    keyClueBn: 'পাসওয়ার্ডের ইঙ্গিত', keyClueNoteBn: '২০১৮ সালের মামলার তারিখই চাবিকাঠি।', secondClueBn: 'অ্যাক্সেস কার্ড',
    witnessName: 'অরুন্ধতী পাল', witnessRole: 'সাইবার বিশ্লেষক'
  },
  {
    number: 99, chapterId: 10, titleBn: 'অন্তরালের মুখোশ', titleEn: 'Mask of Antorale', category: 'ব্ল্যাকমেইল', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'উত্তর কলকাতা, পুরোনো গুদাম', dateBn: '২৯ জুলাই, রাত ১১:৪৫', backdrop: 'sceneStudy', weatherEffect: 'rain',
    victimBn: 'শহরের নীরব সাক্ষীরা', hookBn: 'সবকটি ষড়যন্ত্রের পেছনে থাকা সেই ছায়া-ব্যক্তির প্রথম সরাসরি চিঠি।',
    culpritName: 'দেবাশিস চক্রবর্তী', culpritRole: 'সিন্ডিকেট প্রধান', motiveBn: 'কলকাতার অপরাধ নেটওয়ার্ক ধরে রাখা।',
    keyClueBn: 'মূল রিংয়ের সিলমোহর', keyClueNoteBn: 'প্রতিটি পুরোনো চিঠিতেই একই ছাপ।', secondClueBn: 'এনক্রিপ্টেড লগবুক',
    witnessName: 'ইন্সপেক্টর রজত দে', witnessRole: 'পুলিশ কর্মকর্তা'
  },
  {
    number: 100, chapterId: 10, titleBn: 'শেষ সাক্ষী', titleEn: 'The Final Witness', category: 'হত্যা রহস্য', difficulty: 'অত্যন্ত কঠিন',
    locationBn: 'হাওড়া ব্রিজ ও হুগলি ঘাট', dateBn: '০১ আগস্ট, ভোর ০৪:৩০', backdrop: 'sceneGhat', weatherEffect: 'fog',
    victimBn: 'সত্যের অন্তিম লড়াই', hookBn: 'বৃষ্টি ও কুয়াশা ভেদ করে সংকেত ঘোড়াই মুখোমুখি হলেন ২০১৮ সালের সেই শেষ সাক্ষীর—যিনি জানেন পুরো সত্য।',
    culpritName: 'দেবাশিস চক্রবর্তী', culpritRole: 'সিন্ডিকেট প্রধান', motiveBn: 'পুরোনো অপরাধের শেষ প্রমাণ ধ্বংস করা।',
    keyClueBn: 'সত্যিকারের ২০১৮ লগবুক', keyClueNoteBn: 'দেবাশিসের নিজের স্বাক্ষরিত নথি।', secondClueBn: 'শেষ সাক্ষীর ভয়েস টেপ',
    witnessName: 'সুপর্ণা রায়', witnessRole: 'শেষ সাক্ষী'
  },
];

function buildCaseFromBlueprint(bp: CaseBlueprint): DetectiveCase {
  const pad = String(bp.number).padStart(3, '0');
  const id = `case-${pad}`;
  const culpritId = `sus-${pad}-culprit`;
  const witnessId = `sus-${pad}-witness`;
  const extra1Id = `sus-${pad}-extra1`;
  const extra2Id = `sus-${pad}-extra2`;
  const keyEvId = `ev-${pad}-key`;
  const secondEvId = `ev-${pad}-second`;
  const witnessEvId = `ev-${pad}-witness`;
  const forensicEvId = `ev-${pad}-forensic`;

  const pointsMap: Record<CaseDifficulty, number> = {
    'সহজ': 260,
    'মধ্যম': 340,
    'কঠিন': 440,
    'অত্যন্ত কঠিন': 540,
  };

  const extraNames = [
    ['সুবীর ব্যানার্জি', 'নিরাপত্তা কর্মী'],
    ['মিলন দাস', 'দোকানদার'],
    ['অঞ্জলি সেন', 'প্রতিবেশী'],
    ['তপন রায়', 'হিসাব সহকারী'],
    ['রত্না পাল', 'পরিচারিকা'],
    ['কৌশিক মিত্র', 'আইনজীবী'],
  ];
  const e1 = extraNames[bp.number % extraNames.length];
  const e2 = extraNames[(bp.number + 2) % extraNames.length];

  const exprList: ExpressionState[] = ['nervous', 'evasive', 'suspicious', 'angry'];
  const culpritExpr = exprList[bp.number % exprList.length];

  const MALE_WITNESS_CASES = new Set([
    8, 12, 16, 22, 23, 28, 32, 35, 36, 38, 40, 41, 44, 46, 48, 50, 51, 56,
    65, 66, 67, 69, 72, 74, 75, 82, 87, 88, 91, 92, 93, 94, 95, 96, 97, 99,
  ]);
  const isWitnessMale = MALE_WITNESS_CASES.has(bp.number);

  // Guaranteed non-overlapping 4-quadrant coordinates (minimum pairwise distance >= 24%)
  const jitterX = (bp.number * 3) % 10;
  const jitterY = (bp.number * 5) % 8;

  return {
    id,
    number: bp.number,
    chapterId: bp.chapterId,
    titleBn: bp.titleBn,
    titleEn: bp.titleEn,
    category: bp.category,
    difficulty: bp.difficulty,
    locationBn: bp.locationBn,
    dateBn: bp.dateBn,
    backdrop: bp.backdrop,
    weatherEffect: bp.weatherEffect,
    summaryBn: bp.hookBn,
    introNarrationBn: `${bp.locationBn}-এ ${bp.dateBn}। ${bp.hookBn} সংশ্লিষ্ট ব্যক্তি: ${bp.victimBn}। সংকেত ঘোড়াই ঘটনাস্থলে পৌঁছে প্রতিটি সূক্ষ্ম প্রমাণ পরীক্ষা শুরু করলেন।`,
    victimProfileBn: `${bp.victimBn}। ${bp.locationBn} অঞ্চলে এই ঘটনাকে কেন্দ্র করে তীব্র চাঞ্চল্য তৈরি হয়েছে।`,
    objectivesBn: [
      'ঘটনাস্থল থেকে অন্তত ৩টি প্রমাণ সংগ্রহ করুন',
      'সন্দেহভাজনদের জেরা করে অসঙ্গতি ধরুন',
      'সঠিক অপরাধী ও প্রমাণ নির্ধারণ করে রিপোর্ট দিন',
    ],
    requiredEvidenceCount: 3,
    evidence: [
      {
        id: keyEvId,
        nameBn: bp.keyClueBn,
        nameEn: 'Primary Forensic Clue',
        categoryBn: 'ফরেনসিক',
        descriptionBn: `${bp.locationBn} থেকে উদ্ধার করা মূল প্রমাণ। ${bp.keyClueNoteBn}`,
        forensicNoteBn: `${bp.keyClueNoteBn} এটি সরাসরি ${bp.culpritName}-এর বক্তব্যের সাথে বিরোধ তৈরি করে।`,
        x: 20 + jitterX,
        y: 66 + jitterY,
        isKeyEvidence: true,
        method: 'examine',
        timestampBn: bp.dateBn,
      },
      {
        id: secondEvId,
        nameBn: bp.secondClueBn,
        nameEn: 'Secondary Physical Evidence',
        categoryBn: 'ভৌত প্রমাণ',
        descriptionBn: `ঘটনাস্থলের আড়ালে পড়ে থাকা গুরুত্বপূর্ণ সূত্র: ${bp.secondClueBn}।`,
        forensicNoteBn: 'এর ওপর পাওয়া দাগ প্রমাণ করে অপরাধটি পূর্বপরিকল্পিত ছিল।',
        x: 68 + jitterX,
        y: 30 + jitterY,
        hidden: true,
        isKeyEvidence: true,
        method: 'collect',
        timestampBn: bp.dateBn,
      },
      {
        id: witnessEvId,
        nameBn: 'সাক্ষীর নোট ও সময়সূচি',
        nameEn: 'Witness Log',
        categoryBn: 'নথিপত্র',
        descriptionBn: `${bp.witnessName} (${bp.witnessRole})-এর লেখা সময়ের হিসাব।`,
        forensicNoteBn: 'সময়ের হিসাবে ঘটনার ঠিক আগে একজন পরিচিত ব্যক্তিকে এলাকায় দেখা গিয়েছিল।',
        x: 22 + jitterX,
        y: 28 + jitterY,
        method: 'document',
        timestampBn: bp.dateBn,
      },
      {
        id: forensicEvId,
        nameBn: 'আঙুলের ছাপ ও ছবি',
        nameEn: 'Latent Fingerprint Scan',
        categoryBn: 'ফরেনসিক',
        descriptionBn: 'প্রবেশপথের হাতল ও টেবিলের কোণে পাওয়া আঙুলের ছাপ।',
        forensicNoteBn: 'ছাপগুলোর একটি সন্দেহভাজন তালিকার সঙ্গে আংশিক মিলে যায়।',
        x: 68 + jitterX,
        y: 68 + jitterY,
        method: 'fingerprint',
        timestampBn: bp.dateBn,
      },
    ],
    suspects: [
      {
        id: culpritId,
        nameBn: bp.culpritName,
        nameEn: bp.culpritName,
        age: 32 + (bp.number % 25),
        roleBn: bp.culpritRole,
        bioBn: `${bp.locationBn} অঞ্চলের সাথে যুক্ত। ঘটনার ঠিক আগেই তাঁকে এলাকায় অস্বাভাবিকভাবে ঘোরাফেরা করতে দেখা গেছে।`,
        motiveBn: bp.motiveBn,
        alibiBn: 'দাবি করছেন ঘটনার সময় তিনি ঘটনাস্থলে ছিলেন না।',
        defaultExpression: culpritExpr,
        portraitType: 'dossier_noir',
        gender: bp.number % 3 === 0 ? 'F' : 'M',
        silhouetteHue: bp.number % 2 === 0 ? '#3f3842' : '#354046',
        initials: bp.culpritName.slice(0, 2),
        statementSummaryBn: `আমি এই ঘটনার কিছুই জানি না। ${bp.victimBn}-এর সাথে আমার কোনো বিরোধ নেই।`,
        dialogues: [
          {
            id: `dlg-${pad}-c1`,
            questionBn: `${bp.keyClueBn} কীভাবে ঘটনাস্থলে এল—আপনি কি ব্যাখ্যা করতে পারবেন?`,
            questionEn: 'Can you explain the primary clue?',
            replyBn: 'ওটা আমার নয়! কেউ নিশ্চয়ই আমাকে ফাঁসানোর জন্য রেখেছে।',
            replyExpression: 'evasive',
            contradictionEvidenceId: keyEvId,
            contradictionReplyBn: `থামুন... আপনি ওটা পরীক্ষা করেছেন? হ্যাঁ, আমি স্বীকার করছি! ${bp.motiveBn}`,
            contradictionExpression: 'broken',
            contradictionNoteBn: `${bp.culpritName} মূল প্রমাণের সামনে ভেঙে পড়ে অপরাধ স্বীকার করেছেন।`,
            suspicionDelta: 45,
          },
          {
            id: `dlg-${pad}-c2`,
            questionBn: `${bp.secondClueBn} সম্পর্কে আপনার কিছু জানা আছে?`,
            questionEn: 'What do you know about the secondary evidence?',
            replyBn: 'আমি আগে কখনো ওটা দেখিনি। শুধু শুনেছি এখানে ঝামেলা হয়েছিল।',
            replyExpression: 'nervous',
            contradictionEvidenceId: secondEvId,
            contradictionReplyBn: 'না... আমি ওখানে গিয়েছিলাম ঠিকই, কিন্তু ভেবেছিলাম কেউ বুঝতে পারবে না!',
            contradictionExpression: 'shocked',
            contradictionNoteBn: `${bp.secondClueBn} তাঁর উপস্থিতি প্রমাণ করে।`,
            suspicionDelta: 30,
          },
        ],
      },
      {
        id: witnessId,
        nameBn: bp.witnessName,
        nameEn: bp.witnessName,
        age: 29 + (bp.number % 22),
        roleBn: bp.witnessRole,
        bioBn: `ঘটনার প্রত্যক্ষ বা পরোক্ষ সাক্ষী। ${bp.locationBn}-এ দীর্ঘদিন ধরে কাজ করছেন।`,
        motiveBn: 'সরাসরি কোনো শত্রুতা নেই; সত্য প্রকাশে সাহায্য করতে চান।',
        alibiBn: 'ঘটনার সময় নিজের দায়িত্ব পালন করছিলেন।',
        defaultExpression: 'sad',
        portraitType: isWitnessMale ? 'dossier_noir' : 'photo_woman',
        gender: isWitnessMale ? 'M' : 'F',
        silhouetteHue: isWitnessMale ? '#38424d' : '#4a3c48',
        initials: bp.witnessName.slice(0, 2),
        statementSummaryBn: `আমি ${bp.culpritName}-কে ঘটনার আগে খুব অস্থির অবস্থায় দেখেছিলাম।`,
        dialogues: [
          {
            id: `dlg-${pad}-w1`,
            questionBn: 'আপনি ঘটনার ঠিক আগে কাকে দেখেছিলেন?',
            questionEn: 'Who did you see right before?',
            replyBn: `${bp.culpritName}-কে খুব তাড়াহুড়ো করে বেরিয়ে যেতে দেখেছি। হাতে ${bp.secondClueBn}-এর মতো কিছু ছিল।`,
            replyExpression: 'fearful',
            suspicionDelta: -10,
          },
        ],
      },
      {
        id: extra1Id,
        nameBn: e1[0],
        nameEn: e1[0],
        age: 40 + (bp.number % 16),
        roleBn: e1[1],
        bioBn: 'ঘটনার আশপাশে উপস্থিত ছিলেন, তবে তদন্তে সহযোগিতা করছেন।',
        motiveBn: 'কোনো প্রত্যক্ষ উদ্দেশ্য প্রমাণিত হয়নি।',
        alibiBn: 'অন্য কাজে ব্যস্ত ছিলেন।',
        defaultExpression: 'neutral',
        portraitType: 'dossier_noir',
        gender: 'M',
        silhouetteHue: '#394145',
        initials: e1[0].slice(0, 2),
        statementSummaryBn: 'আমি শুধু একটু চিৎকার শুনেছিলাম, তারপর সব শান্ত হয়ে যায়।',
        dialogues: [
          {
            id: `dlg-${pad}-e1`,
            questionBn: 'ঘটনার সময় কোনো অস্বাভাবিক শব্দ শুনেছিলেন?',
            questionEn: 'Did you hear anything unusual?',
            replyBn: 'হ্যাঁ, ঠিক তার আগেই দরজা জোরে বন্ধ হওয়ার শব্দ হয়েছিল।',
            replyExpression: 'confused',
            suspicionDelta: 0,
          },
        ],
      },
      {
        id: extra2Id,
        nameBn: e2[0],
        nameEn: e2[0],
        age: 35 + (bp.number % 19),
        roleBn: e2[1],
        bioBn: 'স্থানীয় বাসিন্দা, যিনি সময়ের হিসাব দিতে সাহায্য করেছেন।',
        motiveBn: 'কোনো শত্রুতা নেই।',
        alibiBn: 'নিজের বাড়িতেই ছিলেন।',
        defaultExpression: 'neutral',
        portraitType: 'dossier_noir',
        gender: bp.number % 2 === 0 ? 'F' : 'M',
        silhouetteHue: '#423d3a',
        initials: e2[0].slice(0, 2),
        statementSummaryBn: 'সংকেতবাবু, দয়া করে আসল অপরাধীকে খুঁজে বের করুন।',
        dialogues: [
          {
            id: `dlg-${pad}-e2`,
            questionBn: 'ঘটনাটি নিয়ে এলাকায় কী আলোচনা হচ্ছে?',
            questionEn: 'What are locals saying?',
            replyBn: 'সবাই বলছে এর পেছনে পুরোনো হিসাব বা গোপন কোনো চুক্তির যোগ আছে।',
            replyExpression: 'neutral',
            suspicionDelta: 0,
          },
        ],
      },
    ],
    timeline: [
      { id: `t-${pad}-1`, timeBn: 'পর্ব ১', eventBn: `${bp.locationBn}-এ অস্বাভাবিক তৎপরতা লক্ষ্য করা যায়`, sourceBn: bp.witnessName },
      { id: `t-${pad}-2`, timeBn: 'পর্ব ২', eventBn: `${bp.keyClueBn} ঘটনাস্থলে পাওয়া যায়`, sourceBn: 'ফরেনসিক রিপোর্ট', isDisputed: true },
      { id: `t-${pad}-3`, timeBn: 'পর্ব ৩', eventBn: `${bp.secondClueBn} উদ্ধার ও তদন্ত শুরু`, sourceBn: 'সংকেত ঘোড়াই' },
    ],
    hintsBn: [
      `লুকিয়ে থাকা প্রমাণ (${bp.secondClueBn}) খুঁজতে জুম/পরীক্ষা মোড চালু করুন।`,
      `${bp.keyClueBn} দেখিয়ে ${bp.culpritName}-কে জেরা করলে আসল সত্য বেরিয়ে আসবে।`,
    ],
    redHerringBn: `${e1[0]} (${e1[1]})-এর উপস্থিতি প্রথমে সন্দেহ জাগালেও তিনি নির্দোষ।`,
    deduction: {
      whatOptions: [
        { id: 'w1', labelBn: `${bp.category}-জনিত পূর্বপরিকল্পিত ঘটনা ও তথ্য গোপনের চেষ্টা` },
        { id: 'w2', labelBn: 'সম্পূর্ণ আকস্মিক ও সাধারণ দুর্ঘটনা' },
        { id: 'w3', labelBn: 'অজ্ঞাতপরিচয় বহিরাগতের কাজ' },
      ],
      whoOptions: [
        { id: 'p1', labelBn: `${bp.culpritName} (${bp.culpritRole})` },
        { id: 'p2', labelBn: `${bp.witnessName} (${bp.witnessRole})` },
        { id: 'p3', labelBn: `${e1[0]} (${e1[1]})` },
        { id: 'p4', labelBn: `${e2[0]} (${e2[1]})` },
      ],
      whyOptions: [
        { id: 'y1', labelBn: bp.motiveBn },
        { id: 'y2', labelBn: 'কোনো উদ্দেশ্য ছাড়াই আকস্মিক উত্তেজনা' },
        { id: 'y3', labelBn: 'পুরোনো বন্ধুত্ব ভাঙার জন্য' },
      ],
      proofOptions: [
        { id: 'e1', labelBn: `${bp.keyClueBn} এবং ${bp.secondClueBn}` },
        { id: 'e2', labelBn: 'সাধারণ এলাকার গুজব' },
        { id: 'e3', labelBn: 'অনুমানভিত্তিক সন্দেহ' },
      ],
      correctWhatId: 'w1',
      correctWhoId: 'p1',
      correctWhyId: 'y1',
      correctProofId: 'e1',
    },
    finalReportBn: `${bp.locationBn}-এ সংঘটিত '${bp.titleBn}' মামলার তদন্ত সফলভাবে সমাপ্ত হয়েছে। ${bp.keyClueBn} ও ${bp.secondClueBn}-এর ভিত্তিতে প্রমাণিত হয়েছে যে ${bp.culpritName} (${bp.culpritRole}) তাঁর উদ্দেশ্য (${bp.motiveBn}) পূরণে এই ঘটনাটি ঘটিয়েছিলেন। সাক্ষী ${bp.witnessName}-এর বক্তব্যের সাথে ফরেনসিক প্রমাণ হুবহু মিলে যাওয়ায় মামলাটি নিষ্পত্তি করা হলো।`,
    pointsReward: pointsMap[bp.difficulty],
    isFullyHandcrafted: false,
  };
}

export const CATALOG_CASES: DetectiveCase[] = BLUEPRINTS.map(buildCaseFromBlueprint);
