import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Monitor,
  Volume2,
  VolumeX,
  Lock,
} from 'lucide-react';
import { buildEpisodeScenes } from '../data/episodeBuilder';
import { toBengaliDigits } from '../data/meta';
import { useOverrides } from '../contexts/OverridesContext';
import { applyEpisodeSceneOverrides } from '../utils/overrides';
import type {
  AspectLayout,
  CameraFraming,
  DetectiveCase,
  DialogueSpeed,
  GraphicsMode,
  LanguageMode,
  TransitionStyle,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { SuspectPortrait } from './SuspectPortrait';

interface CreatorModeScreenProps {
  caseData: DetectiveCase;
  language: LanguageMode;
  graphicsMode: GraphicsMode;
  muted: boolean;
  initialSceneIndex?: number;
  initialLayout?: AspectLayout;
  initialFraming?: CameraFraming;
  initialTransition?: TransitionStyle;
  initialSpeed?: DialogueSpeed;
  initialShowSubtitles?: boolean;
  onToggleMute: () => void;
  onOpenStudio: () => void;
  onBack: () => void;
}

const SPEED_MS: Record<DialogueSpeed, number> = {
  slow: 54,
  normal: 30,
  fast: 14,
};

export function CreatorModeScreen({
  caseData,
  language,
  graphicsMode,
  muted,
  initialSceneIndex = 0,
  initialLayout = '16:9',
  initialFraming = 'wide',
  initialTransition = 'noir',
  initialSpeed = 'normal',
  initialShowSubtitles = true,
  onToggleMute,
  onOpenStudio,
  onBack,
}: CreatorModeScreenProps) {
  const { overrides, getBackdropSrc, getSuspectPortraitOverride, getBrand } = useOverrides();
  const brand = getBrand();
  const scenes = useMemo(
    () => applyEpisodeSceneOverrides(caseData.id, buildEpisodeScenes(caseData), overrides),
    [caseData, overrides]
  );
  const [sceneIdx, setSceneIdx] = useState(
    Math.min(Math.max(0, initialSceneIndex), scenes.length - 1)
  );
  const [layout, setLayout] = useState<AspectLayout>(initialLayout);
  const [framing, setFraming] = useState<CameraFraming>(initialFraming);
  const [transitionStyle, setTransitionStyle] = useState<TransitionStyle>(initialTransition);
  const [speed, setSpeed] = useState<DialogueSpeed>(initialSpeed);
  const [zoomExtra, setZoomExtra] = useState<number>(0);
  const [hideHud, setHideHud] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(initialShowSubtitles);
  const [isPaused, setIsPaused] = useState(false);
  const [delayReveal, setDelayReveal] = useState(true);
  const [revealUnlocked, setRevealUnlocked] = useState(false);
  const [visibleChars, setVisibleChars] = useState(0);
  const [transitionFlash, setTransitionFlash] = useState(false);
  const [clueStep, setClueStep] = useState(0);
  const flashTimerRef = useRef<number | null>(null);

  const scene = scenes[sceneIdx] ?? scenes[0];
  const activeSuspect = scene.suspectId
    ? caseData.suspects.find((s) => s.id === scene.suspectId)
    : undefined;
  const activeEvidence = scene.evidenceId
    ? caseData.evidence.find((e) => e.id === scene.evidenceId)
    : undefined;

  const isRevealLocked = scene.isReveal && delayReveal && !revealUnlocked;
  const fullText = isRevealLocked
    ? language === 'bn'
      ? 'চূড়ান্ত উন্মোচন স্থগিত রাখা হয়েছে। আপনার দর্শকদের অনুমান জানার পর “উন্মোচন চালু করুন” বোতামে ট্যাপ করুন।'
      : 'Final reveal is paused for suspense. Tap "Unlock Reveal" when ready.'
    : scene.narrationBn;

  // Typewriter Bengali subtitle progression
  useEffect(() => {
    setVisibleChars(0);
  }, [sceneIdx, isRevealLocked]);

  useEffect(() => {
    if (isPaused || visibleChars >= fullText.length) return;
    const id = window.setTimeout(() => {
      setVisibleChars((prev) => Math.min(fullText.length, prev + 1));
    }, SPEED_MS[speed]);
    return () => window.clearTimeout(id);
  }, [visibleChars, fullText.length, isPaused, speed]);

  useEffect(() => {
    const mood =
      scene.isReveal && !isRevealLocked
        ? 'reveal'
        : scene.index === 5
          ? 'interrogate'
          : scene.index === 3 || scene.index === 6
            ? 'scene'
            : scene.index === 10
              ? 'solved'
              : 'menu';
    audioEngine.setSceneMood(mood);
  }, [scene.index, scene.isReveal, isRevealLocked]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      audioEngine.stopSpeech();
    };
  }, []);

  const triggerTransition = () => {
    if (transitionStyle === 'cut') return;
    audioEngine.playSceneTransition();
    setTransitionFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setTransitionFlash(false), 320);
  };

  const goToScene = (next: number) => {
    const clamped = Math.min(Math.max(0, next), scenes.length - 1);
    if (clamped === sceneIdx) return;
    triggerTransition();
    setSceneIdx(clamped);
    setFraming(scenes[clamped].cameraDefault);
    setClueStep(0);
    setIsPaused(false);
  };

  const sceneVoiceClip = isRevealLocked
    ? undefined
    : overrides.cases[caseData.id]?.episodeScenes?.[scene.code]?.voiceClipUrl;

  const replayScene = () => {
    triggerTransition();
    setVisibleChars(0);
    setIsPaused(false);
    setClueStep(0);
    audioEngine.playCustomAudio(sceneVoiceClip, fullText);
  };

  const replayDialogue = () => {
    setVisibleChars(0);
    setIsPaused(false);
    audioEngine.playCustomAudio(sceneVoiceClip, fullText);
  };

  const cameraScaleTransform =
    framing === 'wide'
      ? `scale(${(1 + zoomExtra).toFixed(2)})`
      : framing === 'medium'
        ? `scale(${(1.12 + zoomExtra).toFixed(2)}) translate3d(-1%, -1%, 0)`
        : `scale(${(1.26 + zoomExtra).toFixed(2)}) translate3d(0, -2.5%, 0)`;

  const backdropSrc = getBackdropSrc(caseData);
  const shownSubtitle = fullText.slice(0, visibleChars);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#060709] text-[#ece8df]">
      {/* Minimal Exit / HUD Toggle floating corner when HUD is hidden for clean screen recording */}
      {hideHud && (
        <button
          onClick={() => setHideHud(false)}
          className="fixed top-3 right-3 z-50 flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0d0e11]/45 px-3 py-1.5 text-xs text-[#ece8df]/70 opacity-45 transition hover:opacity-100 cursor-pointer"
          aria-label="Show HUD"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{language === 'bn' ? 'কন্ট্রোল' : 'Controls'}</span>
        </button>
      )}

      {/* Top Recording Bar (hidden during clean recording) */}
      {!hideHud && (
        <header className="sticky top-0 z-30 flex w-full items-center justify-between gap-2 border-b border-white/10 bg-[#0d0e11]/95 px-3 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              onClick={() => {
                audioEngine.stopSpeech();
                onBack();
              }}
              className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-md border border-white/10 text-[#ece8df] hover:border-[#b59352] cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-mono text-[11px] text-[#b59352] tabular-nums">
                {scene.code} · {toBengaliDigits(scene.index)}/{toBengaliDigits(scenes.length)} · {caseData.titleBn}
              </p>
              <h1 className="truncate font-display text-sm font-semibold sm:text-base">
                {language === 'bn' ? 'ক্রিয়েটর মোড' : 'Creator Mode'} — {scene.titleBn}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setLayout(layout === '16:9' ? '9:16' : '16:9')}
              className="flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/10 px-2.5 text-xs text-[#dfd9cc] hover:border-[#b59352] cursor-pointer"
              title="Toggle Recording Aspect Ratio"
            >
              {layout === '16:9' ? <Monitor className="h-4 w-4 text-[#b59352]" /> : <Smartphone className="h-4 w-4 text-[#b59352]" />}
              <span>{layout}</span>
            </button>
            <button
              onClick={onOpenStudio}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-md border border-white/10 px-2.5 text-xs text-[#dfd9cc] hover:border-[#b59352] sm:flex cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#b59352]" />
              <span>{language === 'bn' ? 'স্টুডিও' : 'Studio'}</span>
            </button>
            <button
              onClick={onToggleMute}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-white/10 text-[#dfd9cc] hover:border-[#b59352] cursor-pointer"
              aria-label="Toggle Mute"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setHideHud(true)}
              className="flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#b59352] px-3 text-xs font-semibold text-[#0d0e11] hover:bg-[#cba764] cursor-pointer whitespace-nowrap"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>{language === 'bn' ? 'রেকর্ড ভিউ' : 'Hide HUD'}</span>
            </button>
          </div>
        </header>
      )}

      {/* Cinematic Recording Stage */}
      <main className="flex w-full flex-1 items-center justify-center p-2 sm:p-4">
        <div
          className={`relative overflow-hidden bg-[#0a0b0e] shadow-2xl transition-all duration-300 ${
            layout === '9:16'
              ? 'aspect-[9/16] max-h-[82vh] w-full max-w-[420px] rounded-xl border border-white/10'
              : 'aspect-[16/9] w-full max-w-6xl rounded-xl border border-white/10'
          }`}
        >
          {/* Animated Scene Backdrop */}
          <img
            src={backdropSrc}
            alt={caseData.locationBn}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out"
            style={{
              transform: cameraScaleTransform,
              filter: isRevealLocked ? 'brightness(0.42) blur(2px)' : 'brightness(0.84)',
            }}
          />
          <AtmosphereCanvas mode={caseData.weatherEffect} graphicsMode={graphicsMode} />

          {/* Cinematic vignette & measured contrast scrim */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,7,9,0.58) 0%, transparent 28%, rgba(6,7,9,0.3) 55%, rgba(6,7,9,0.94) 100%)',
            }}
          />

          {/* Noir Transition Flash */}
          {transitionFlash && (
            <div
              className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
              style={{
                backgroundColor: transitionStyle === 'noir' ? '#050608' : '#000000',
                opacity: 0.85,
              }}
            />
          )}

          {/* Scene Title Tag (clean, zero clutter) */}
          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between p-4 sm:p-6">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-[#d4ae66]">
                {scene.subtitleTagBn} · CASE {String(caseData.number).padStart(3, '0')}
              </p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-[#f6f1e6] sm:text-2xl">
                {scene.titleBn}
              </h2>
            </div>
            {scene.index === 1 && (
              <p className="hidden text-right text-xs text-[#cfc8ba] sm:block">
                {caseData.locationBn}
                <br />
                {caseData.dateBn}
              </p>
            )}
          </div>

          {/* Center Focal Subject: Suspect Portrait / Evidence Card / Audience Prompt / Suspense Lock */}
          <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 pb-28 pt-16 sm:px-8 sm:pb-36">
            {isRevealLocked ? (
              <div className="max-w-md rounded-xl border border-[#b59352]/50 bg-[#0e0f14]/90 p-6 text-center shadow-2xl">
                <Lock className="mx-auto h-9 w-9 text-[#b59352]" />
                <p className="mt-3 font-display text-xl font-bold text-[#f4efe4]">
                  {language === 'bn' ? 'চূড়ান্ত সত্য অপেক্ষায়...' : 'Reveal Delayed'}
                </p>
                <p className="mt-2 text-xs text-[#c5bfb3]">
                  {language === 'bn'
                    ? 'সাসপেন্স তৈরি করুন, তারপর আসল অপরাধীর নাম প্রকাশ করুন।'
                    : 'Build suspense, then reveal the true culprit.'}
                </p>
                <button
                  onClick={() => {
                    audioEngine.playContradiction();
                    setRevealUnlocked(true);
                  }}
                  className="mt-4 min-h-[44px] rounded-md bg-[#b59352] px-6 py-2 text-sm font-semibold text-[#0d0e11] transition hover:bg-[#cba764] cursor-pointer"
                >
                  {language === 'bn' ? 'উন্মোচন চালু করুন' : 'Unlock Reveal'}
                </button>
              </div>
            ) : scene.isAudiencePrompt ? (
              <div className="max-w-lg rounded-xl border border-[#b59352]/60 bg-[#0d0e11]/88 p-6 text-center shadow-2xl">
                <p className="font-mono text-xs tracking-widest text-[#b59352]">
                  {language === 'bn' ? 'দর্শকদের জন্য প্রশ্ন' : 'AUDIENCE POLL'}
                </p>
                <p className="mt-3 font-display text-xl font-bold leading-snug text-[#f6f1e6] sm:text-2xl">
                  “{scene.audienceQuestionBn}”
                </p>
                <p className="mt-3 text-xs text-[#b5b0a5]">
                  {language === 'bn'
                    ? 'এখন রেকর্ডিং থামিয়ে আপনার মন্তব্য যোগ করতে পারেন।'
                    : 'Pause here to share your commentary.'}
                </p>
              </div>
            ) : activeSuspect ? (
              <div
                className={`w-full overflow-hidden rounded-xl border border-white/15 shadow-2xl ${
                  layout === '9:16' ? 'max-w-[260px]' : 'max-w-[290px]'
                }`}
              >
                <SuspectPortrait
                  suspect={activeSuspect}
                  expression={scene.expression ?? activeSuspect.defaultExpression}
                  language={language}
                  graphicsMode={graphicsMode}
                  overrideSrc={getSuspectPortraitOverride(caseData.id, activeSuspect.id)}
                />
              </div>
            ) : activeEvidence ? (
              <div className="w-full max-w-md rounded-xl border border-[#b59352]/40 bg-[#0f1116]/90 p-5 shadow-2xl">
                <p className="font-mono text-[11px] text-[#b59352]">
                  {activeEvidence.categoryBn} · {activeEvidence.timestampBn}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#f4efe4]">
                  {activeEvidence.nameBn}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#dfd9cc]">
                  {activeEvidence.descriptionBn}
                </p>
                {clueStep > 0 && (
                  <p className="mt-3 rounded-md bg-[#1f1b14] p-3 text-xs text-[#f0dca8]">
                    <strong>ফরেনসিক বিশ্লেষণ:</strong> {activeEvidence.forensicNoteBn}
                  </p>
                )}
                <button
                  onClick={() => setClueStep((prev) => (prev === 0 ? 1 : 0))}
                  className="mt-3 min-h-[38px] rounded border border-[#b59352]/50 px-3 text-xs font-medium text-[#e5cfa0] hover:bg-[#231f18] cursor-pointer"
                >
                  {clueStep === 0
                    ? language === 'bn'
                      ? 'ফরেনসিক নোট দেখান'
                      : 'Reveal Forensic Note'
                    : language === 'bn'
                      ? 'সংক্ষিপ্ত করুন'
                      : 'Hide Note'}
                </button>
              </div>
            ) : scene.index === 1 ? (
              <div className="flex flex-col items-center text-center">
                <img
                  src={brand.detectivePortraitUrl}
                  alt={brand.detectiveNameBn}
                  referrerPolicy="no-referrer"
                  className={`pointer-events-none select-none object-contain object-bottom drop-shadow-[0_14px_30px_rgba(0,0,0,0.9)] [filter:brightness(0.94)_contrast(1.06)] ${
                    layout === '9:16' ? 'h-52 sm:h-64' : 'h-44 sm:h-56'
                  }`}
                />
                <p className="mt-1 font-mono text-xs tracking-[0.25em] text-[#b59352]">
                  ANTORALE · EPISODE {String(caseData.number).padStart(3, '0')}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#f6f1e6] sm:text-4xl">
                  {caseData.titleBn}
                </h3>
                <p className="mt-1 text-xs text-[#d2ccc0] sm:text-sm">
                  {caseData.locationBn} · {caseData.category}
                </p>
              </div>
            ) : scene.index === 2 || scene.index === 8 || scene.index === 10 ? (
              <div className="flex flex-col items-center text-center">
                <img
                  src={brand.detectivePortraitUrl}
                  alt={brand.detectiveNameBn}
                  referrerPolicy="no-referrer"
                  className={`pointer-events-none select-none object-contain object-bottom drop-shadow-[0_14px_32px_rgba(0,0,0,0.9)] [filter:brightness(0.94)_contrast(1.06)] ${
                    layout === '9:16' ? 'h-64 sm:h-76' : 'h-56 sm:h-68'
                  }`}
                />
                <p className="mt-2 font-mono text-[11px] tracking-[0.2em] text-[#d4ae66]">
                  {brand.detectiveNameBn} · তদন্তকারী
                </p>
              </div>
            ) : null}
          </div>

          {/* Cinematic Bengali Subtitle Bar */}
          {showSubtitles && (
            <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-4 sm:px-8 sm:pb-6">
              <div className="mx-auto max-w-4xl rounded-lg bg-[#090a0d]/86 px-4 py-3 sm:px-6 sm:py-4">
                <p className="text-[11px] font-medium text-[#d4ae66]">
                  {scene.speakerBn}
                </p>
                <p
                  className={`mt-1 leading-relaxed text-[#f6f2ea] ${
                    layout === '9:16' ? 'text-base sm:text-lg' : 'text-sm sm:text-lg'
                  }`}
                >
                  {shownSubtitle}
                  {visibleChars < fullText.length && (
                    <span className="ml-0.5 inline-block h-4 w-0.5 bg-[#b59352] align-middle" />
                  )}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Recording Control Deck (hidden when hideHud=true) */}
      {!hideHud && (
        <footer className="sticky bottom-0 z-30 w-full border-t border-white/10 bg-[#0d0e11]/95 px-3 py-2.5 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            {/* Playback Controls */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => goToScene(sceneIdx - 1)}
                disabled={sceneIdx === 0}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-white/10 text-[#ece8df] disabled:opacity-35 cursor-pointer"
                aria-label="Previous Scene"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsPaused((p) => !p)}
                className="flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#b59352] px-3.5 text-xs font-semibold text-[#0d0e11] cursor-pointer"
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                <span>{isPaused ? 'চালু' : 'বিরতি'}</span>
              </button>
              <button
                onClick={() => goToScene(sceneIdx + 1)}
                disabled={sceneIdx === scenes.length - 1}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-white/10 text-[#ece8df] disabled:opacity-35 cursor-pointer"
                aria-label="Next Scene"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={replayScene}
                className="flex min-h-[40px] items-center gap-1 rounded-md border border-white/10 px-2.5 text-xs text-[#cfc8ba] hover:border-[#b59352] cursor-pointer"
                title="Replay Scene"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">রিপ্লে</span>
              </button>
              <button
                onClick={replayDialogue}
                className="flex min-h-[40px] items-center gap-1 rounded-md border border-white/10 px-2.5 text-xs text-[#cfc8ba] hover:border-[#b59352] cursor-pointer"
                title="Read Bengali Narration"
              >
                <AudioLines className="h-3.5 w-3.5 text-[#b59352]" />
                <span className="hidden sm:inline">ভয়েস</span>
              </button>
            </div>

            {/* Camera & Framing Controls */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(['wide', 'medium', 'closeup'] as const).map((cam) => (
                <button
                  key={cam}
                  onClick={() => setFraming(cam)}
                  className={`min-h-[36px] rounded border px-2.5 transition cursor-pointer ${
                    framing === cam
                      ? 'border-[#b59352] bg-[#211d15] text-[#f2dfb5]'
                      : 'border-white/10 text-[#a8a296] hover:border-white/25'
                  }`}
                >
                  {cam === 'wide' ? 'ওয়াইড' : cam === 'medium' ? 'মিডিয়াম' : 'ক্লোজ-আপ'}
                </button>
              ))}
              <button
                onClick={() => setShowSubtitles((s) => !s)}
                className={`min-h-[36px] rounded border px-2.5 cursor-pointer ${
                  showSubtitles ? 'border-[#b59352]/60 text-[#f2dfb5]' : 'border-white/10 text-[#9b9588]'
                }`}
              >
                সাবটাইটেল
              </button>
              <button
                onClick={() => setDelayReveal((d) => !d)}
                className={`min-h-[36px] rounded border px-2.5 cursor-pointer ${
                  delayReveal ? 'border-[#b83232]/60 text-[#f4c6c6]' : 'border-white/10 text-[#9b9588]'
                }`}
              >
                সাসপেন্স লক
              </button>
              <button
                onClick={() =>
                  setSpeed((sp) => (sp === 'slow' ? 'normal' : sp === 'normal' ? 'fast' : 'slow'))
                }
                className="min-h-[36px] rounded border border-white/10 px-2.5 text-[#cfc8ba] cursor-pointer"
              >
                গতি: {speed === 'slow' ? 'ধীর' : speed === 'normal' ? 'স্বাভাবিক' : 'দ্রুত'}
              </button>
              <label className="hidden items-center gap-1.5 text-[11px] text-[#9b9588] lg:flex">
                <Maximize2 className="h-3.5 w-3.5" />
                <input
                  type="range"
                  min={0}
                  max={0.25}
                  step={0.05}
                  value={zoomExtra}
                  onChange={(e) => setZoomExtra(Number(e.target.value))}
                  className="w-16 accent-[#b59352]"
                />
              </label>
              <button
                onClick={() =>
                  setTransitionStyle((t) => (t === 'noir' ? 'fade' : t === 'fade' ? 'cut' : 'noir'))
                }
                className="hidden min-h-[36px] rounded border border-white/10 px-2.5 text-[#cfc8ba] md:inline-flex items-center cursor-pointer"
              >
                ট্রানজিশন: {transitionStyle}
              </button>
            </div>
          </div>

          <p className="mx-auto mt-1.5 max-w-6xl text-center text-[11px] text-[#7f7a70]">
            {language === 'bn'
              ? 'রেকর্ডিংয়ের জন্য Android-এর নিজস্ব Screen Recorder ব্যবহার করুন এবং “রেকর্ড ভিউ” চালু করুন।'
              : 'Use your Android built-in screen recorder with Hide HUD enabled for a clean capture.'}
          </p>
        </footer>
      )}
    </div>
  );
}
