import type { CaseProgress, GameSaveData, GraphicsMode } from '../types/game';

const DB_NAME = 'antorale_detective_db';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const SAVE_KEY = 'primary_save';
const LOCAL_FALLBACK_KEY = 'antorale_detective_save_v1';

export function createDefaultSave(): GameSaveData {
  return {
    version: 1,
    language: 'bn',
    graphicsMode: 'high',
    totalPoints: 0,
    activeCaseId: null,
    caseProgress: {},
    unlockedAchievements: [],
    audio: {
      muted: false,
      masterVolume: 0.65,
      musicVolume: 0.7,
      dialogueVolume: 0.9,
      sfxVolume: 0.8,
      rainAmbience: true,
      voiceNarration: true,
      sfxEnabled: true,
    },
    lastSavedAt: Date.now(),
  };
}

export function createEmptyCaseProgress(caseId: string): CaseProgress {
  return {
    caseId,
    status: 'in_progress',
    collectedEvidenceIds: [],
    photographedIds: [],
    askedDialogueIds: [],
    contradictionsFound: [],
    boardConnections: [],
    hintsUsed: 0,
    wrongAttempts: 0,
    bestRating: 0,
    pointsEarned: 0,
    notes: '',
  };
}

function isValidGraphicsMode(value: unknown): value is GraphicsMode {
  return value === 'low' || value === 'medium' || value === 'high';
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string')));
}

/**
 * Safely migrates and sanitizes persisted save data from IndexedDB/localStorage.
 * Protects against missing fields, corrupted types, NaN numbers, and old schema versions.
 */
export function sanitizeGameSave(raw: unknown): GameSaveData {
  const defaults = createDefaultSave();
  if (!raw || typeof raw !== 'object') return defaults;

  const obj = raw as Record<string, unknown>;
  const rawAudio = (obj.audio && typeof obj.audio === 'object' ? obj.audio : {}) as Record<string, unknown>;
  const rawVolume = typeof rawAudio.masterVolume === 'number' && Number.isFinite(rawAudio.masterVolume)
    ? Math.min(1, Math.max(0, rawAudio.masterVolume))
    : defaults.audio.masterVolume;

  const sanitizedProgress: Record<string, CaseProgress> = {};
  if (obj.caseProgress && typeof obj.caseProgress === 'object') {
    for (const [caseId, entry] of Object.entries(obj.caseProgress as Record<string, unknown>)) {
      if (!entry || typeof entry !== 'object') continue;
      const p = entry as Record<string, unknown>;
      const status =
        p.status === 'solved' || p.status === 'in_progress' || p.status === 'unstarted'
          ? p.status
          : 'in_progress';
      const boardConnections = Array.isArray(p.boardConnections)
        ? p.boardConnections.filter(
            (c): c is { id: string; fromId: string; toId: string; labelBn?: string } =>
              !!c &&
              typeof c === 'object' &&
              typeof (c as Record<string, unknown>).id === 'string' &&
              typeof (c as Record<string, unknown>).fromId === 'string' &&
              typeof (c as Record<string, unknown>).toId === 'string'
          )
        : [];

      sanitizedProgress[caseId] = {
        caseId,
        status,
        collectedEvidenceIds: sanitizeStringArray(p.collectedEvidenceIds),
        photographedIds: sanitizeStringArray(p.photographedIds),
        askedDialogueIds: sanitizeStringArray(p.askedDialogueIds),
        contradictionsFound: sanitizeStringArray(p.contradictionsFound),
        boardConnections,
        hintsUsed: typeof p.hintsUsed === 'number' && Number.isFinite(p.hintsUsed) && p.hintsUsed >= 0 ? Math.floor(p.hintsUsed) : 0,
        wrongAttempts: typeof p.wrongAttempts === 'number' && Number.isFinite(p.wrongAttempts) && p.wrongAttempts >= 0 ? Math.floor(p.wrongAttempts) : 0,
        bestRating: typeof p.bestRating === 'number' && Number.isFinite(p.bestRating) ? Math.min(5, Math.max(0, Math.floor(p.bestRating))) : 0,
        pointsEarned: typeof p.pointsEarned === 'number' && Number.isFinite(p.pointsEarned) && p.pointsEarned >= 0 ? Math.floor(p.pointsEarned) : 0,
        solvedAt: typeof p.solvedAt === 'number' && Number.isFinite(p.solvedAt) ? p.solvedAt : undefined,
        notes: typeof p.notes === 'string' ? p.notes : '',
      };
    }
  }

  const clampUnit = (val: unknown, fallback: number) =>
    typeof val === 'number' && Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : fallback;

  return {
    version: 1,
    language: obj.language === 'en' ? 'en' : 'bn',
    graphicsMode: isValidGraphicsMode(obj.graphicsMode) ? obj.graphicsMode : defaults.graphicsMode,
    totalPoints:
      typeof obj.totalPoints === 'number' && Number.isFinite(obj.totalPoints) && obj.totalPoints >= 0
        ? Math.floor(obj.totalPoints)
        : 0,
    activeCaseId: typeof obj.activeCaseId === 'string' ? obj.activeCaseId : null,
    caseProgress: sanitizedProgress,
    unlockedAchievements: sanitizeStringArray(obj.unlockedAchievements),
    audio: {
      muted: typeof rawAudio.muted === 'boolean' ? rawAudio.muted : defaults.audio.muted,
      masterVolume: rawVolume,
      musicVolume: clampUnit(rawAudio.musicVolume, defaults.audio.musicVolume),
      dialogueVolume: clampUnit(rawAudio.dialogueVolume, defaults.audio.dialogueVolume),
      sfxVolume: clampUnit(rawAudio.sfxVolume, defaults.audio.sfxVolume),
      rainAmbience: typeof rawAudio.rainAmbience === 'boolean' ? rawAudio.rainAmbience : defaults.audio.rainAmbience,
      voiceNarration: typeof rawAudio.voiceNarration === 'boolean' ? rawAudio.voiceNarration : defaults.audio.voiceNarration,
      sfxEnabled: typeof rawAudio.sfxEnabled === 'boolean' ? rawAudio.sfxEnabled : defaults.audio.sfxEnabled,
    },
    lastSavedAt:
      typeof obj.lastSavedAt === 'number' && Number.isFinite(obj.lastSavedAt)
        ? obj.lastSavedAt
        : Date.now(),
  };
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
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

export async function loadGameSave(): Promise<GameSaveData> {
  const db = await openDB();
  if (db) {
    try {
      const data = await new Promise<unknown>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(SAVE_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(undefined);
      });
      if (data && typeof data === 'object') {
        return sanitizeGameSave(data);
      }
    } catch {
      // fall through to localStorage
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (raw) {
      return sanitizeGameSave(JSON.parse(raw));
    }
  } catch {
    // ignore corrupt JSON save safely
  }
  return createDefaultSave();
}

export async function persistGameSave(save: GameSaveData): Promise<boolean> {
  const stamped: GameSaveData = sanitizeGameSave({ ...save, lastSavedAt: Date.now() });
  let saved = false;
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(stamped));
    saved = true;
  } catch {
    // ignore storage quota errors
  }

  const db = await openDB();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(stamped, SAVE_KEY);
        tx.oncomplete = () => {
          saved = true;
          resolve();
        };
        tx.onerror = () => resolve();
      });
    } catch {
      // ignore
    }
  }
  return saved;
}

export async function clearGameSave(): Promise<GameSaveData> {
  const fresh = createDefaultSave();
  try {
    localStorage.removeItem(LOCAL_FALLBACK_KEY);
  } catch {
    // ignore
  }
  const db = await openDB();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(SAVE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // ignore
    }
  }
  return fresh;
}
