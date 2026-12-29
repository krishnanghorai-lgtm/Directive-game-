import type { DetectiveCase, EpisodeScene } from '../types/game';
import type { ContentOverrides, SavedImageAsset, SavedVoiceAsset } from '../types/overrides';

const DB_NAME = 'antorale_overrides_db';
const DB_VERSION = 1;
const STORE_NAME = 'overrides';
const KEY = 'active_overrides';

export function createMediaId(prefix: 'img' | 'vox'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyOverrides(): ContentOverrides {
  return {
    version: 1,
    brand: {},
    voice: {
      voiceURI: '',
      rate: 0.94,
      pitch: 0.96,
    },
    backdrops: {},
    cases: {},
    customImages: [],
    customVoices: [],
    updatedAt: Date.now(),
  };
}

export function sanitizeOverrides(raw: unknown): ContentOverrides {
  const base = createEmptyOverrides();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const brand =
    obj.brand && typeof obj.brand === 'object'
      ? ({ ...(obj.brand as Record<string, unknown>) } as ContentOverrides['brand'])
      : {};

  const rawVoice = (obj.voice && typeof obj.voice === 'object' ? obj.voice : {}) as Record<
    string,
    unknown
  >;
  const clamp = (v: unknown, min: number, max: number, fb: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fb;

  const backdrops: Record<string, string> = {};
  if (obj.backdrops && typeof obj.backdrops === 'object') {
    for (const [k, v] of Object.entries(obj.backdrops as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) backdrops[k] = v;
    }
  }

  const cases: ContentOverrides['cases'] = {};
  if (obj.cases && typeof obj.cases === 'object') {
    for (const [caseId, val] of Object.entries(obj.cases as Record<string, unknown>)) {
      if (val && typeof val === 'object') {
        cases[caseId] = val as ContentOverrides['cases'][string];
      }
    }
  }

  const customImages: SavedImageAsset[] = [];
  if (Array.isArray(obj.customImages)) {
    for (const item of obj.customImages) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      if (typeof rec.id === 'string' && typeof rec.dataUrl === 'string' && rec.dataUrl.trim()) {
        customImages.push({
          id: rec.id,
          label: typeof rec.label === 'string' && rec.label.trim() ? rec.label.trim() : 'ছবি',
          dataUrl: rec.dataUrl,
          createdAt: typeof rec.createdAt === 'number' ? rec.createdAt : Date.now(),
        });
      }
    }
  }

  const customVoices: SavedVoiceAsset[] = [];
  if (Array.isArray(obj.customVoices)) {
    for (const item of obj.customVoices) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      if (typeof rec.id === 'string' && typeof rec.dataUrl === 'string' && rec.dataUrl.trim()) {
        customVoices.push({
          id: rec.id,
          label: typeof rec.label === 'string' && rec.label.trim() ? rec.label.trim() : 'ভয়েস ক্লিপ',
          dataUrl: rec.dataUrl,
          durationSec:
            typeof rec.durationSec === 'number' && Number.isFinite(rec.durationSec) && rec.durationSec >= 0
              ? Math.round(rec.durationSec)
              : undefined,
          source: rec.source === 'recorded' ? 'recorded' : 'uploaded',
          createdAt: typeof rec.createdAt === 'number' ? rec.createdAt : Date.now(),
        });
      }
    }
  }

  return {
    version: 1,
    brand,
    voice: {
      voiceURI: typeof rawVoice.voiceURI === 'string' ? rawVoice.voiceURI : '',
      rate: clamp(rawVoice.rate, 0.5, 1.8, 0.94),
      pitch: clamp(rawVoice.pitch, 0.5, 1.6, 0.96),
    },
    backdrops,
    cases,
    customImages,
    customVoices,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
  };
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadOverrides(): Promise<ContentOverrides> {
  const db = await openDB();
  if (db) {
    try {
      const data = await new Promise<unknown>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(undefined);
      });
      if (data) return sanitizeOverrides(data);
    } catch {
      // fall back cleanly
    }
  }
  return createEmptyOverrides();
}

export async function saveOverrides(next: ContentOverrides): Promise<boolean> {
  const stamped = sanitizeOverrides({ ...next, updatedAt: Date.now() });
  const db = await openDB();
  if (!db) return false;
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(stamped, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function clearOverrides(): Promise<ContentOverrides> {
  const empty = createEmptyOverrides();
  const db = await openDB();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // ignore
    }
  }
  return empty;
}

/** Merges user edits onto any DetectiveCase without mutating the source database */
export function applyCaseOverrides(
  base: DetectiveCase,
  overrides: ContentOverrides
): DetectiveCase {
  const co = overrides.cases[base.id];
  if (!co) return base;

  return {
    ...base,
    titleBn: co.titleBn?.trim() || base.titleBn,
    summaryBn: co.summaryBn?.trim() || base.summaryBn,
    locationBn: co.locationBn?.trim() || base.locationBn,
    dateBn: co.dateBn?.trim() || base.dateBn,
    introNarrationBn: co.introNarrationBn?.trim() || base.introNarrationBn,
    victimProfileBn: co.victimProfileBn?.trim() || base.victimProfileBn,
    finalReportBn: co.finalReportBn?.trim() || base.finalReportBn,
    evidence: base.evidence.map((ev) => {
      const evo = co.evidence?.[ev.id];
      if (!evo) return ev;
      return {
        ...ev,
        nameBn: evo.nameBn?.trim() || ev.nameBn,
        descriptionBn: evo.descriptionBn?.trim() || ev.descriptionBn,
        forensicNoteBn: evo.forensicNoteBn?.trim() || ev.forensicNoteBn,
      };
    }),
    suspects: base.suspects.map((s) => {
      const so = co.suspects?.[s.id];
      if (!so) return s;
      return {
        ...s,
        nameBn: so.nameBn?.trim() || s.nameBn,
        roleBn: so.roleBn?.trim() || s.roleBn,
        bioBn: so.bioBn?.trim() || s.bioBn,
        alibiBn: so.alibiBn?.trim() || s.alibiBn,
        statementSummaryBn: so.statementSummaryBn?.trim() || s.statementSummaryBn,
        dialogues: s.dialogues.map((d) => {
          const dlo = so.dialogues?.[d.id];
          if (!dlo) return d;
          return {
            ...d,
            questionBn: dlo.questionBn?.trim() || d.questionBn,
            replyBn: dlo.replyBn?.trim() || d.replyBn,
            contradictionReplyBn: dlo.contradictionReplyBn?.trim() || d.contradictionReplyBn,
            contradictionNoteBn: dlo.contradictionNoteBn?.trim() || d.contradictionNoteBn,
          };
        }),
      };
    }),
  };
}

/** Merges user scene script overrides onto a 10-scene Creator Mode timeline */
export function applyEpisodeSceneOverrides(
  caseId: string,
  scenes: EpisodeScene[],
  overrides: ContentOverrides
): EpisodeScene[] {
  const sceneMap = overrides.cases[caseId]?.episodeScenes;
  if (!sceneMap) return scenes;
  return scenes.map((sc) => {
    const o = sceneMap[sc.code];
    if (!o) return sc;
    return {
      ...sc,
      titleBn: o.titleBn?.trim() || sc.titleBn,
      speakerBn: o.speakerBn?.trim() || sc.speakerBn,
      narrationBn: o.narrationBn?.trim() || sc.narrationBn,
    };
  });
}

/** Helper to read any uploaded image/audio file into a persistent Data URL */
export function readFileAsDataUrl(file: File, maxBytes = 8 * 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxBytes) {
      reject(new Error(`ফাইলটি অনেক বড় (সর্বোচ্চ ${Math.round(maxBytes / (1024 * 1024))} MB)।`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('ফাইল পড়তে সমস্যা হয়েছে।'));
    };
    reader.onerror = () => reject(new Error('ফাইল পড়তে সমস্যা হয়েছে।'));
    reader.readAsDataURL(file);
  });
}
