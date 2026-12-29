import { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { ALL_CASES, getCaseById } from './data/cases';
import { ACHIEVEMENTS } from './data/meta';
import { useOverrides } from './contexts/OverridesContext';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type {
  AspectLayout,
  AudioSettings,
  CameraFraming,
  CaseProgress,
  DetectiveCase,
  DialogueSpeed,
  GameSaveData,
  GraphicsMode,
  LanguageMode,
  ScreenView,
  TransitionStyle,
} from './types/game';
import { audioEngine } from './utils/audio';
import {
  clearGameSave,
  createDefaultSave,
  createEmptyCaseProgress,
  loadGameSave,
  persistGameSave,
} from './utils/storage';
import { TitleScreen } from './components/TitleScreen';
import { CaseFilesScreen } from './components/CaseFilesScreen';
import { InvestigationWorkspace } from './components/InvestigationWorkspace';
import { CreatorModeScreen } from './components/CreatorModeScreen';
import { DirectorStudioScreen } from './components/DirectorStudioScreen';
import {
  AboutScreen,
  AchievementsScreen,
  GlobalBoardScreen,
  NotebookScreen,
  SettingsScreen,
} from './components/SecondaryScreens';

export function evaluateAchievements(save: GameSaveData): string[] {
  const unlocked = new Set(save.unlockedAchievements);
  const allProgress = Object.values(save.caseProgress);
  const solved = allProgress.filter((p) => p.status === 'solved');
  const totalEvidence = allProgress.reduce((acc, p) => acc + p.collectedEvidenceIds.length, 0);
  const totalContradictions = allProgress.reduce((acc, p) => acc + p.contradictionsFound.length, 0);
  const totalLinks = allProgress.reduce((acc, p) => acc + p.boardConnections.length, 0);
  const flawlessCount = solved.filter((p) => p.wrongAttempts === 0).length;
  const sharpEye = solved.some((p) => p.bestRating === 5 && p.hintsUsed === 0);

  if (solved.length >= 1) unlocked.add('first_case');
  if (solved.length >= 5) unlocked.add('five_cases');
  if (solved.length >= 10) unlocked.add('ten_cases');
  if (solved.length >= 25) unlocked.add('master_mind');
  if (solved.length >= 50) unlocked.add('legend_of_bengal');
  if (sharpEye) unlocked.add('sharp_eye');
  if (totalContradictions >= 3) unlocked.add('lie_detector');
  if (totalLinks >= 5) unlocked.add('board_architect');
  if (totalEvidence >= 25) unlocked.add('forensic_expert');
  if (flawlessCount >= 3) unlocked.add('no_mistake');

  return ACHIEVEMENTS.filter((a) => unlocked.has(a.id)).map((a) => a.id);
}

export default function App() {
  const [save, setSave] = useState<GameSaveData>(createDefaultSave);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<ScreenView>('title');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [caseSessionNonce, setCaseSessionNonce] = useState(0);
  const [studioInitialTab, setStudioInitialTab] = useState<
    'scenes' | 'pack' | 'audio' | 'audit' | 'editor'
  >('scenes');
  const { getEffectiveCase } = useOverrides();
  const [creatorOpts, setCreatorOpts] = useState<{
    caseId: string;
    sceneIndex: number;
    layout: AspectLayout;
    framing: CameraFraming;
    transition: TransitionStyle;
    speed: DialogueSpeed;
    showSubtitles: boolean;
  }>({
    caseId: ALL_CASES[0].id,
    sceneIndex: 0,
    layout: '16:9',
    framing: 'wide',
    transition: 'noir',
    speed: 'normal',
    showSubtitles: true,
  });
  const isOnline = useOnlineStatus();

  useEffect(() => {
    let active = true;
    loadGameSave().then((loaded) => {
      if (!active) return;
      setSave(loaded);
      audioEngine.updateSettings(loaded.audio);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistGameSave(save);
    audioEngine.updateSettings(save.audio);
  }, [save, hydrated]);

  useEffect(() => {
    if (view !== 'investigate' && view !== 'creator') {
      audioEngine.setSceneMood('menu');
    }
  }, [view]);

  useEffect(() => {
    const startOnce = () => {
      audioEngine.startAmbience();
      window.removeEventListener('pointerdown', startOnce);
    };
    window.addEventListener('pointerdown', startOnce);
    return () => {
      window.removeEventListener('pointerdown', startOnce);
      audioEngine.stopAmbience();
    };
  }, []);

  const solvedCount = useMemo(
    () => Object.values(save.caseProgress).filter((p) => p.status === 'solved').length,
    [save.caseProgress]
  );

  const openCase = useCallback((caseData: DetectiveCase) => {
    audioEngine.playClick();
    setActiveCaseId(caseData.id);
    setSave((prev) => {
      const existing = prev.caseProgress[caseData.id];
      return {
        ...prev,
        activeCaseId: caseData.id,
        caseProgress: existing
          ? prev.caseProgress
          : { ...prev.caseProgress, [caseData.id]: createEmptyCaseProgress(caseData.id) },
      };
    });
    setView('investigate');
  }, []);

  const handleStartNew = useCallback(() => {
    const nextUnsolved =
      ALL_CASES.find((c) => save.caseProgress[c.id]?.status !== 'solved') ?? ALL_CASES[0];
    openCase(nextUnsolved);
  }, [save.caseProgress, openCase]);

  const handleContinue = useCallback(() => {
    if (save.activeCaseId) {
      const c = getCaseById(save.activeCaseId);
      if (c) {
        openCase(c);
        return;
      }
    }
    handleStartNew();
  }, [save.activeCaseId, openCase, handleStartNew]);

  const handleUpdateProgress = useCallback(
    (updater: (prev: CaseProgress) => CaseProgress) => {
      if (!activeCaseId) return;
      setSave((prev) => {
        const current = prev.caseProgress[activeCaseId] ?? createEmptyCaseProgress(activeCaseId);
        const updated = updater(current);
        const nextSave: GameSaveData = {
          ...prev,
          caseProgress: { ...prev.caseProgress, [activeCaseId]: updated },
        };
        nextSave.unlockedAchievements = evaluateAchievements(nextSave);
        return nextSave;
      });
    },
    [activeCaseId]
  );

  const handleSolveCase = useCallback(
    (rating: number, points: number) => {
      if (!activeCaseId) return;
      setSave((prev) => {
        const current = prev.caseProgress[activeCaseId] ?? createEmptyCaseProgress(activeCaseId);
        const alreadySolved = current.status === 'solved';
        const deltaPoints = alreadySolved
          ? Math.max(0, points - current.pointsEarned)
          : points;
        const updated: CaseProgress = {
          ...current,
          status: 'solved',
          bestRating: Math.max(current.bestRating, rating),
          pointsEarned: Math.max(current.pointsEarned, points),
          solvedAt: Date.now(),
        };
        const nextSave: GameSaveData = {
          ...prev,
          totalPoints: prev.totalPoints + deltaPoints,
          caseProgress: { ...prev.caseProgress, [activeCaseId]: updated },
        };
        const unlocked = evaluateAchievements(nextSave);
        const newlyUnlocked = unlocked.filter((id) => !prev.unlockedAchievements.includes(id));
        const bonus = newlyUnlocked.reduce((acc, id) => {
          const ach = ACHIEVEMENTS.find((a) => a.id === id);
          return acc + (ach?.points ?? 0);
        }, 0);
        nextSave.unlockedAchievements = unlocked;
        nextSave.totalPoints += bonus;
        return nextSave;
      });
    },
    [activeCaseId]
  );

  const handleNextCase = useCallback(() => {
    if (!activeCaseId) {
      handleStartNew();
      return;
    }
    const idx = ALL_CASES.findIndex((c) => c.id === activeCaseId);
    const next = ALL_CASES[idx + 1] ?? ALL_CASES[0];
    openCase(next);
  }, [activeCaseId, handleStartNew, openCase]);

  const handleToggleMute = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      audio: { ...prev.audio, muted: !prev.audio.muted },
    }));
  }, []);

  const handleChangeAudio = useCallback((audio: AudioSettings) => {
    setSave((prev) => ({ ...prev, audio }));
  }, []);

  const handleChangeLanguage = useCallback((language: LanguageMode) => {
    setSave((prev) => ({ ...prev, language }));
  }, []);

  const handleChangeGraphicsMode = useCallback((graphicsMode: GraphicsMode) => {
    setSave((prev) => ({ ...prev, graphicsMode }));
  }, []);

  const handleRestartCase = useCallback(() => {
    if (!activeCaseId) return;
    setSave((prev) => ({
      ...prev,
      caseProgress: {
        ...prev.caseProgress,
        [activeCaseId]: createEmptyCaseProgress(activeCaseId),
      },
    }));
    setCaseSessionNonce((n) => n + 1);
  }, [activeCaseId]);

  const handleResetSave = useCallback(async () => {
    const fresh = await clearGameSave();
    setSave(fresh);
    setActiveCaseId(null);
    setView('title');
  }, []);

  // Fixed keyboard effect with proper dependency array & Escape back navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (isTyping) return;

      if (view === 'title' && e.key === 'Enter') {
        handleContinue();
      } else if (e.key === 'Escape') {
        audioEngine.stopSpeech();
        if (view === 'investigate') setView('cases');
        else if (view !== 'title') setView('title');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, handleContinue]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d0e11] text-[#ece8df]">
        <h1 className="font-display text-3xl font-bold text-[#f4efe4]">অন্তরালে</h1>
        <p className="mt-2 text-xs text-[#b59352]">কেস ফাইল প্রস্তুত হচ্ছে...</p>
      </div>
    );
  }

  const rawCurrentCase = activeCaseId ? getCaseById(activeCaseId) : undefined;
  const currentCase = rawCurrentCase ? getEffectiveCase(rawCurrentCase) : undefined;
  const currentProgress = activeCaseId
    ? save.caseProgress[activeCaseId] ?? createEmptyCaseProgress(activeCaseId)
    : undefined;
  const rawCreatorCase = getCaseById(creatorOpts.caseId) ?? ALL_CASES[0];
  const creatorCase = getEffectiveCase(rawCreatorCase);

  return (
    <>
      {view === 'title' && (
        <TitleScreen
          language={save.language}
          graphicsMode={save.graphicsMode}
          totalPoints={save.totalPoints}
          solvedCount={solvedCount}
          totalCases={ALL_CASES.length}
          hasActiveCase={!!save.activeCaseId}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onNavigate={(v) => {
            audioEngine.playClick();
            if (v === 'studio') setStudioInitialTab('scenes');
            setView(v);
          }}
        />
      )}

      {view === 'cases' && (
        <CaseFilesScreen
          language={save.language}
          caseProgress={save.caseProgress}
          solvedCount={solvedCount}
          onBack={() => setView('title')}
          onSelectCase={openCase}
          onOpenCreator={(c) => {
            setCreatorOpts((prev) => ({ ...prev, caseId: c.id, sceneIndex: 0 }));
            setView('creator');
          }}
        />
      )}

      {view === 'creator' && (
        <CreatorModeScreen
          key={`${creatorOpts.caseId}-${creatorOpts.sceneIndex}`}
          caseData={creatorCase}
          language={save.language}
          graphicsMode={save.graphicsMode}
          muted={save.audio.muted}
          initialSceneIndex={creatorOpts.sceneIndex}
          initialLayout={creatorOpts.layout}
          initialFraming={creatorOpts.framing}
          initialTransition={creatorOpts.transition}
          initialSpeed={creatorOpts.speed}
          initialShowSubtitles={creatorOpts.showSubtitles}
          onToggleMute={handleToggleMute}
          onOpenStudio={() => {
            setStudioInitialTab('scenes');
            setView('studio');
          }}
          onBack={() => setView('title')}
        />
      )}

      {view === 'studio' && (
        <DirectorStudioScreen
          key={studioInitialTab}
          language={save.language}
          audio={save.audio}
          initialCaseId={creatorOpts.caseId}
          initialTab={studioInitialTab}
          onChangeAudio={handleChangeAudio}
          onLaunchCreator={(opts) => {
            setCreatorOpts(opts);
            setView('creator');
          }}
          onBack={() => setView('title')}
        />
      )}

      {view === 'investigate' && currentCase && currentProgress && (
        <InvestigationWorkspace
          key={`${currentCase.id}-${caseSessionNonce}`}
          caseData={currentCase}
          progress={currentProgress}
          language={save.language}
          graphicsMode={save.graphicsMode}
          muted={save.audio.muted}
          onToggleMute={handleToggleMute}
          onBack={() => setView('cases')}
          onNextCase={handleNextCase}
          onRestartCase={handleRestartCase}
          onUpdateProgress={handleUpdateProgress}
          onSolveCase={handleSolveCase}
        />
      )}

      {view === 'notebook' && (
        <NotebookScreen
          save={save}
          onBack={() => setView('title')}
          onOpenCase={(id) => {
            const c = getCaseById(id);
            if (c) openCase(c);
          }}
        />
      )}

      {view === 'board' && (
        <GlobalBoardScreen
          save={save}
          onBack={() => setView('title')}
          onOpenCase={(id) => {
            const c = getCaseById(id);
            if (c) openCase(c);
          }}
        />
      )}

      {view === 'achievements' && (
        <AchievementsScreen save={save} onBack={() => setView('title')} />
      )}

      {view === 'settings' && (
        <SettingsScreen
          language={save.language}
          graphicsMode={save.graphicsMode}
          audio={save.audio}
          lastSavedAt={save.lastSavedAt}
          onChangeLanguage={handleChangeLanguage}
          onChangeGraphicsMode={handleChangeGraphicsMode}
          onChangeAudio={handleChangeAudio}
          onResetSave={handleResetSave}
          onOpenEditor={() => {
            setStudioInitialTab('editor');
            setView('studio');
          }}
          onBack={() => setView('title')}
        />
      )}

      {view === 'about' && <AboutScreen language={save.language} onBack={() => setView('title')} />}

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-[#b59352]/40 bg-[#1a1610] px-3 py-2 text-xs text-[#f2dfb5] shadow-lg">
          <WifiOff className="h-3.5 w-3.5 text-[#b59352]" />
          <span>অফলাইন মোড — সংরক্ষিত ডেটা চালু আছে</span>
        </div>
      )}
    </>
  );
}
