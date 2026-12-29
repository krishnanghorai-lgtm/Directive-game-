import type { DetectiveCase } from '../../types/game';
import { CHAPTERS } from '../meta';
import { HANDCRAFTED_CASES } from './handcrafted';
import { CATALOG_CASES } from './catalog';

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed * 2654435761;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s ^ (s >>> 13)) * 1274126177;
    s = s ^ (s >>> 16);
    const j = Math.abs(s) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function finalizeCase(c: DetectiveCase): DetectiveCase {
  const d = c.deduction;
  return {
    ...c,
    deduction: {
      ...d,
      whatOptions: seededShuffle(d.whatOptions, c.number * 11 + 1),
      whoOptions: seededShuffle(d.whoOptions, c.number * 17 + 3),
      whyOptions: seededShuffle(d.whyOptions, c.number * 23 + 5),
      proofOptions: seededShuffle(d.proofOptions, c.number * 29 + 7),
    },
  };
}

export const ALL_CASES: DetectiveCase[] = [...HANDCRAFTED_CASES, ...CATALOG_CASES].map(finalizeCase);

export function getCaseById(caseId: string): DetectiveCase | undefined {
  return ALL_CASES.find((c) => c.id === caseId);
}

export function getCasesByChapter(chapterId: number): DetectiveCase[] {
  return ALL_CASES.filter((c) => c.chapterId === chapterId);
}

export function getChapterById(chapterId: number) {
  return CHAPTERS.find((ch) => ch.id === chapterId);
}

export function isChapterUnlocked(chapterId: number, solvedCount: number): boolean {
  const ch = getChapterById(chapterId);
  if (!ch) return false;
  return solvedCount >= ch.requiredSolved;
}
