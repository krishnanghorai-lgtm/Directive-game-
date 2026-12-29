import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ASSETS } from '../constants/assets';
import { DETECTIVE_PROFILE } from '../data/meta';
import type { DetectiveCase } from '../types/game';
import type { ContentOverrides } from '../types/overrides';
import { audioEngine } from '../utils/audio';
import {
  applyCaseOverrides,
  clearOverrides,
  createEmptyOverrides,
  loadOverrides,
  saveOverrides,
} from '../utils/overrides';

interface OverridesContextValue {
  overrides: ContentOverrides;
  updateOverrides: (updater: (prev: ContentOverrides) => ContentOverrides) => void;
  replaceAllOverrides: (next: ContentOverrides) => void;
  resetAllOverrides: () => Promise<void>;
  getEffectiveCase: (base: DetectiveCase) => DetectiveCase;
  getBackdropSrc: (caseData: DetectiveCase) => string;
  getSuspectPortraitOverride: (caseId: string, suspectId: string) => string | undefined;
  getBrand: () => {
    gameTitleBn: string;
    subtitleEn: string;
    taglineBn: string;
    detectiveNameBn: string;
    detectiveNameEn: string;
    detectiveProfessionBn: string;
    detectiveLocationBn: string;
    detectiveBioBn: string;
    detectivePortraitUrl: string;
  };
}

const OverridesContext = createContext<OverridesContextValue | null>(null);

export function OverridesProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<ContentOverrides>(createEmptyOverrides);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    loadOverrides().then((loaded) => {
      if (!active) return;
      setOverrides(loaded);
      audioEngine.updateVoiceTuning(loaded.voice);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveOverrides(overrides);
    audioEngine.updateVoiceTuning(overrides.voice);
  }, [overrides, ready]);

  const updateOverrides = useCallback((updater: (prev: ContentOverrides) => ContentOverrides) => {
    setOverrides((prev) => ({ ...updater(prev), updatedAt: Date.now() }));
  }, []);

  const replaceAllOverrides = useCallback((next: ContentOverrides) => {
    setOverrides({ ...next, updatedAt: Date.now() });
  }, []);

  const resetAllOverrides = useCallback(async () => {
    const fresh = await clearOverrides();
    setOverrides(fresh);
  }, []);

  const getEffectiveCase = useCallback(
    (base: DetectiveCase) => applyCaseOverrides(base, overrides),
    [overrides]
  );

  const getBackdropSrc = useCallback(
    (caseData: DetectiveCase) =>
      overrides.cases[caseData.id]?.backdropUrl ||
      overrides.backdrops[caseData.backdrop] ||
      ASSETS[caseData.backdrop],
    [overrides]
  );

  const getSuspectPortraitOverride = useCallback(
    (caseId: string, suspectId: string) =>
      overrides.cases[caseId]?.suspects?.[suspectId]?.portraitUrl || undefined,
    [overrides]
  );

  const getBrand = useCallback(() => {
    const b = overrides.brand;
    return {
      gameTitleBn: b.gameTitleBn?.trim() || 'অন্তরালে',
      subtitleEn: b.subtitleEn?.trim() || 'THE BENGALI DETECTIVE FILES',
      taglineBn: b.taglineBn?.trim() || '“প্রতিটি অপরাধের পেছনে লুকিয়ে থাকে একটি সত্য।”',
      detectiveNameBn: b.detectiveNameBn?.trim() || DETECTIVE_PROFILE.nameBn,
      detectiveNameEn: b.detectiveNameEn?.trim() || DETECTIVE_PROFILE.nameEn,
      detectiveProfessionBn: b.detectiveProfessionBn?.trim() || DETECTIVE_PROFILE.professionBn,
      detectiveLocationBn: b.detectiveLocationBn?.trim() || DETECTIVE_PROFILE.locationBn,
      detectiveBioBn: b.detectiveBioBn?.trim() || DETECTIVE_PROFILE.bioBn,
      detectivePortraitUrl: b.detectivePortraitUrl || ASSETS.detectiveSanket,
    };
  }, [overrides]);

  return (
    <OverridesContext.Provider
      value={{
        overrides,
        updateOverrides,
        replaceAllOverrides,
        resetAllOverrides,
        getEffectiveCase,
        getBackdropSrc,
        getSuspectPortraitOverride,
        getBrand,
      }}
    >
      {children}
    </OverridesContext.Provider>
  );
}

export function useOverrides() {
  const ctx = useContext(OverridesContext);
  if (!ctx) throw new Error('useOverrides must be used inside OverridesProvider');
  return ctx;
}
