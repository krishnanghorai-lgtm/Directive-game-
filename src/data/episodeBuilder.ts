import { ALL_CASES } from './cases';
import { toBengaliDigits } from './meta';
import type { CreatorPack, DetectiveCase, EpisodeFormat, EpisodeScene } from '../types/game';

export function getEpisodeFormat(caseData: DetectiveCase): EpisodeFormat {
  if (caseData.number >= 98) {
    return {
      id: 'multipart',
      labelBn: 'ধারাবাহিক পর্ব',
      labelEn: 'Multi-Part Story',
      durationBn: '২–৪ পর্ব',
      minutes: 32,
    };
  }
  if (caseData.isFullyHandcrafted) {
    return {
      id: 'special',
      labelBn: 'বিশেষ তদন্ত',
      labelEn: 'Special Investigation',
      durationBn: '২৫–৪০ মি.',
      minutes: 28,
    };
  }
  if (caseData.difficulty === 'সহজ') {
    return {
      id: 'short',
      labelBn: 'স্বল্প রহস্য',
      labelEn: 'Short Mystery',
      durationBn: '৫–৮ মি.',
      minutes: 7,
    };
  }
  return {
    id: 'standard',
    labelBn: 'পূর্ণাঙ্গ তদন্ত',
    labelEn: 'Standard Investigation',
    durationBn: '১২–২০ মি.',
    minutes: 16,
  };
}

/**
 * Transforms any DetectiveCase into a structured 10-scene YouTube episode timeline
 * optimized for screen recording in both 16:9 landscape and 9:16 portrait formats.
 */
export function buildEpisodeScenes(caseData: DetectiveCase): EpisodeScene[] {
  const firstEv = caseData.evidence[0];
  const hiddenEv = caseData.evidence.find((e) => e.hidden) ?? caseData.evidence[1] ?? firstEv;
  const culpritSuspect =
    caseData.suspects.find((s) =>
      s.dialogues.some((d) => !!d.contradictionEvidenceId)
    ) ?? caseData.suspects[0];
  const keyDialogue =
    culpritSuspect?.dialogues.find((d) => !!d.contradictionEvidenceId) ??
    culpritSuspect?.dialogues[0];
  const correctWho = caseData.deduction.whoOptions.find(
    (o) => o.id === caseData.deduction.correctWhoId
  );
  const correctWhy = caseData.deduction.whyOptions.find(
    (o) => o.id === caseData.deduction.correctWhyId
  );
  const nextCase =
    ALL_CASES.find((c) => c.number === caseData.number + 1) ?? ALL_CASES[0];

  return [
    {
      index: 1,
      code: 'SC-01',
      titleBn: 'সিনেম্যাটিক ভূমিকা',
      titleEn: 'Cinematic Intro',
      narrationBn: `${caseData.locationBn}। ${caseData.dateBn}। ${caseData.summaryBn} — সত্যটা কি আসলেই চোখে দেখা ঘটনার মতো, নাকি অন্তরালে লুকিয়ে আছে অন্য কোনো খেলা?`,
      speakerBn: 'সংকেত ঘোড়াই',
      cameraDefault: 'wide',
      durationHintSec: 30,
      subtitleTagBn: 'সূচনা',
    },
    {
      index: 2,
      code: 'SC-02',
      titleBn: 'কেস ব্রিফিং',
      titleEn: 'Case Briefing',
      narrationBn: `সংশ্লিষ্ট পরিচিতি: ${caseData.victimProfileBn} ${caseData.introNarrationBn}`,
      speakerBn: 'তদন্ত নথি',
      cameraDefault: 'medium',
      durationHintSec: 45,
      subtitleTagBn: 'ঘটনার বিবরণ',
    },
    {
      index: 3,
      code: 'SC-03',
      titleBn: 'ঘটনাস্থল পরিদর্শন',
      titleEn: 'Crime Scene Inspection',
      narrationBn: firstEv
        ? `প্রথম বড় সূত্র: ${firstEv.nameBn}। ${firstEv.descriptionBn} ফরেনসিক পর্যবেক্ষণ: ${firstEv.forensicNoteBn}`
        : caseData.introNarrationBn,
      speakerBn: 'সংকেত ঘোড়াই',
      evidenceId: firstEv?.id,
      cameraDefault: 'closeup',
      durationHintSec: 60,
      subtitleTagBn: 'প্রমাণ সন্ধান',
    },
    {
      index: 4,
      code: 'SC-04',
      titleBn: 'সন্দেহভাজন পরিচয়',
      titleEn: 'Suspect Introduction',
      narrationBn: `এই মামলায় মোট ${toBengaliDigits(caseData.suspects.length)} জন সন্দেহভাজন: ${caseData.suspects
        .map((s) => `${s.nameBn} (${s.roleBn})`)
        .join(', ')}। প্রত্যেকের নিজস্ব অ্যালিবাই আছে—কিন্তু সবার কথা কি সত্য?`,
      speakerBn: 'সংকেত ঘোড়াই',
      suspectId: culpritSuspect?.id,
      expression: culpritSuspect?.defaultExpression ?? 'suspicious',
      cameraDefault: 'medium',
      durationHintSec: 55,
      subtitleTagBn: 'সন্দেহভাজন',
    },
    {
      index: 5,
      code: 'SC-05',
      titleBn: 'জেরা ও অসঙ্গতি',
      titleEn: 'Interrogation',
      narrationBn: keyDialogue
        ? `সংকেত জিজ্ঞেস করলেন: “${keyDialogue.questionBn}” — ${culpritSuspect.nameBn} উত্তর দিলেন: “${keyDialogue.replyBn}”`
        : `${culpritSuspect?.nameBn ?? ''}-এর বক্তব্যে বেশ কিছু অস্বাভাবিকতা ধরা পড়ছে।`,
      speakerBn: culpritSuspect?.nameBn ?? 'সন্দেহভাজন',
      suspectId: culpritSuspect?.id,
      expression: keyDialogue?.replyExpression ?? 'evasive',
      cameraDefault: 'closeup',
      durationHintSec: 75,
      subtitleTagBn: 'জেরা',
    },
    {
      index: 6,
      code: 'SC-06',
      titleBn: 'সূত্র সংযোগ',
      titleEn: 'Evidence Connection',
      narrationBn: hiddenEv
        ? `লুকানো সূত্রের উন্মোচন: ${hiddenEv.nameBn}। ${hiddenEv.forensicNoteBn} এই প্রমাণটিই আগের বক্তব্যের সাথে সরাসরি বিরোধ তৈরি করছে।`
        : 'সব প্রমাণ একসাথে মেলাতেই সময়ের অসঙ্গতি স্পষ্ট হয়ে উঠল।',
      speakerBn: 'প্রমাণের বোর্ড',
      evidenceId: hiddenEv?.id,
      cameraDefault: 'wide',
      durationHintSec: 50,
      subtitleTagBn: 'সংযোগ',
    },
    {
      index: 7,
      code: 'SC-07',
      titleBn: 'দর্শকদের প্রশ্ন',
      titleEn: 'Audience Interaction',
      narrationBn:
        'এখন বিরতি নেওয়ার সেরা সময়! দর্শকদের উদ্দেশ্যে প্রশ্ন করুন এবং কমেন্টে তাঁদের অনুমান জানতে চান—তারপর চূড়ান্ত সত্যটি প্রকাশ করুন।',
      speakerBn: 'দর্শক বিরতি',
      cameraDefault: 'medium',
      durationHintSec: 25,
      isAudiencePrompt: true,
      audienceQuestionBn: `আপনার মতে “${caseData.titleBn}” মামলার আসল অপরাধী কে? ভিডিওটি থামিয়ে কমেন্টে আপনার যুক্তি লিখুন!`,
      subtitleTagBn: 'দর্শক মতামত',
    },
    {
      index: 8,
      code: 'SC-08',
      titleBn: 'চূড়ান্ত বিশ্লেষণ',
      titleEn: 'Final Deduction',
      narrationBn: `বিভ্রান্তিকর সূত্র ছিল: ${caseData.redHerringBn} কিন্তু ফরেনসিক প্রমাণ এবং সময়ের রেখা অন্য এক সত্যের দিকে ইঙ্গিত করছে।`,
      speakerBn: 'সংকেত ঘোড়াই',
      cameraDefault: 'medium',
      durationHintSec: 45,
      subtitleTagBn: 'সিদ্ধান্ত',
    },
    {
      index: 9,
      code: 'SC-09',
      titleBn: 'সিনেম্যাটিক উন্মোচন',
      titleEn: 'Cinematic Reveal',
      narrationBn: `আসল দায়ী: ${correctWho?.labelBn ?? ''}। উদ্দেশ্য: ${correctWhy?.labelBn ?? ''}। ${keyDialogue?.contradictionReplyBn ? `প্রমাণের সামনে ভেঙে পড়ে তিনি বললেন: “${keyDialogue.contradictionReplyBn}”` : ''}`,
      speakerBn: culpritSuspect?.nameBn ?? 'সত্য উন্মোচন',
      suspectId: culpritSuspect?.id,
      expression: keyDialogue?.contradictionExpression ?? 'broken',
      cameraDefault: 'closeup',
      durationHintSec: 65,
      isReveal: true,
      subtitleTagBn: 'রহস্য উন্মোচন',
    },
    {
      index: 10,
      code: 'SC-10',
      titleBn: 'উপসংহার ও পরবর্তী পর্ব',
      titleEn: 'Case Conclusion',
      narrationBn: `${caseData.finalReportBn} — পরবর্তী পর্বে থাকছে: CASE ${String(nextCase.number).padStart(3, '0')} “${nextCase.titleBn}” (${nextCase.locationBn})।`,
      speakerBn: 'সংকেত ঘোড়াই',
      cameraDefault: 'wide',
      durationHintSec: 40,
      subtitleTagBn: 'সমাপ্তি',
    },
  ];
}

/**
 * Generates separate YouTube Creator aids (never auto-shown during gameplay recording).
 */
export function buildCreatorPack(caseData: DetectiveCase): CreatorPack {
  const numStr = String(caseData.number).padStart(3, '0');
  const nextCase =
    ALL_CASES.find((c) => c.number === caseData.number + 1) ?? ALL_CASES[0];

  return {
    caseId: caseData.id,
    titleSuggestionsBn: [
      `${caseData.titleBn} | বাংলা গোয়েন্দা রহস্য | অন্তরালে কেস ${toBengaliDigits(numStr)}`,
      `একটি প্রমাণ সবকিছু বদলে দিল! ${caseData.titleBn} — সংকেত ঘোড়াইয়ের তদন্ত`,
      `${caseData.locationBn}-এর অন্ধকার সত্য: ${caseData.titleBn} (${caseData.category})`,
    ],
    descriptionBn: `অন্তরালে – The Bengali Detective Files | পর্ব ${toBengaliDigits(numStr)}: ${caseData.titleBn}\n\n${caseData.summaryBn}\nস্থান: ${caseData.locationBn}\nবিভাগ: ${caseData.category} · কঠিনতা: ${caseData.difficulty}\n\nআপনার মতে আসল অপরাধী কে? কমেন্টে লিখুন! পরবর্তী পর্ব দেখতে চ্যানেলটি সাবস্ক্রাইব করুন।`,
    hashtags: [
      '#অন্তরালে',
      '#বাংলাগোয়েন্দা',
      '#BengaliMystery',
      '#KolkataThriller',
      '#DetectiveStory',
      '#CrimeThrillerBangla',
      '#SanketGhorai',
    ],
    thumbnailTextBn: `কে আসল অপরাধী?\n${caseData.titleBn}`,
    introScriptBn: `“রাত তখন গভীর। ${caseData.locationBn}। এমন এক ঘটনা ঘটল যার উত্তর কারো জানা নেই। আপনি কি সংকেত ঘোড়াইয়ের আগে সত্যটা ধরে ফেলতে পারবেন? চলুন শুরু করি অন্তরালের কেস ${toBengaliDigits(numStr)}।”`,
    narrationTipsBn: [
      'SC-01 (ভূমিকা) অংশে ধীরে কথা বলুন এবং বৃষ্টির আবহ চালু রাখুন।',
      'SC-05 (জেরা) চলাকালে প্রমাণ দেখানোর আগে ২–৩ সেকেন্ড নীরবতা রাখলে সাসপেন্স বাড়ে।',
      'SC-07 (দর্শক বিরতি)-এ স্ক্রিন থামিয়ে সরাসরি দর্শকদের কমেন্ট করার আহ্বান জানান।',
      'SC-09 (উন্মোচন) পর্বে ক্লোজ-আপ ক্যামেরা ফ্রেমিং ব্যবহার করুন।',
    ],
    audienceQuestionsBn: [
      `আপনার মতে কে আসল অপরাধী?`,
      `এই প্রমাণটি (${caseData.evidence[0]?.nameBn ?? 'প্রথম প্রমাণ'}) কি সন্দেহভাজনকে নির্দোষ প্রমাণ করে?`,
      `আপনি হলে প্রথমে কাকে জিজ্ঞাসাবাদ করতেন?`,
      `কোন সূত্রটি দেখে আপনার সবচেয়ে বেশি সন্দেহ হয়েছে?`,
    ],
    outroNarrationBn: `“প্রতিটি রহস্যের আড়ালে লুকিয়ে থাকে এক অজানা সত্য। আজকের কেস এখানেই শেষ, কিন্তু শহরের অন্ধকার এখনো শেষ হয়নি।”`,
    nextEpisodeTeaserBn: `পরবর্তী পর্ব — CASE ${String(nextCase.number).padStart(3, '0')}: “${nextCase.titleBn}” (${nextCase.locationBn})। ${nextCase.summaryBn}`,
  };
}
