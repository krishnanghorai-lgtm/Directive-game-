import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  BookOpen,
  Camera,
  CheckCircle2,
  Eye,
  Fingerprint,
  HelpCircle,
  LayoutGrid,
  Link2,
  MapPin,
  MessageSquare,
  RotateCcw,
  Scale,
  Search,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { selectCharacterAsset } from '../data/characterRegistry';
import { EXPRESSION_META, toBengaliDigits } from '../data/meta';
import { useOverrides } from '../contexts/OverridesContext';
import type {
  CaseProgress,
  DetectiveCase,
  EvidenceItem,
  ExpressionState,
  GraphicsMode,
  InvestigationTab,
  LanguageMode,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { SuspectPortrait } from './SuspectPortrait';

interface InvestigationWorkspaceProps {
  caseData: DetectiveCase;
  progress: CaseProgress;
  language: LanguageMode;
  graphicsMode?: GraphicsMode;
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onNextCase: () => void;
  onRestartCase?: () => void;
  onUpdateProgress: (updater: (prev: CaseProgress) => CaseProgress) => void;
  onSolveCase: (rating: number, points: number) => void;
}

export function InvestigationWorkspace({
  caseData,
  progress,
  language,
  graphicsMode = 'high',
  muted,
  onToggleMute,
  onBack,
  onNextCase,
  onRestartCase,
  onUpdateProgress,
  onSolveCase,
}: InvestigationWorkspaceProps) {
  const [tab, setTab] = useState<InvestigationTab>('scene');
  const [forensicLens, setForensicLens] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const [activeSuspectId, setActiveSuspectId] = useState<string>(caseData.suspects[0]?.id ?? '');
  const [activeExpression, setActiveExpression] = useState<ExpressionState>(
    caseData.suspects[0]?.defaultExpression ?? 'neutral'
  );
  const [dialogueText, setDialogueText] = useState<string>(
    caseData.suspects[0]?.statementSummaryBn ?? ''
  );
  const [dialogueBanner, setDialogueBanner] = useState<string | null>(null);
  const [presentingDialogueId, setPresentingDialogueId] = useState<string | null>(null);
  const [activeDialogueId, setActiveDialogueId] = useState<string | null>(null);
  const { overrides, getBackdropSrc, getSuspectPortraitOverride } = useOverrides();
  const caseOverride = overrides.cases[caseData.id];
  const [hintIndex, setHintIndex] = useState<number>(-1);
  const [toast, setToast] = useState<string | null>(null);
  const [boardSelectedId, setBoardSelectedId] = useState<string | null>(null);

  // Final deduction state
  const [whatId, setWhatId] = useState('');
  const [whoId, setWhoId] = useState('');
  const [whyId, setWhyId] = useState('');
  const [proofId, setProofId] = useState('');
  const [deductionFeedback, setDeductionFeedback] = useState<string | null>(null);
  const [showSolvedModal, setShowSolvedModal] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [solvedResult, setSolvedResult] = useState<{ stars: number; earned: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    const mood = showSolvedModal
      ? 'solved'
      : tab === 'interrogate'
        ? 'interrogate'
        : tab === 'board'
          ? 'board'
          : tab === 'deduce'
            ? 'reveal'
            : 'scene';
    audioEngine.setSceneMood(mood);
  }, [tab, showSolvedModal]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      audioEngine.stopSpeech();
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const activeSuspect = useMemo(
    () => caseData.suspects.find((s) => s.id === activeSuspectId) ?? caseData.suspects[0],
    [caseData.suspects, activeSuspectId]
  );

  const collectedSet = useMemo(
    () => new Set(progress.collectedEvidenceIds),
    [progress.collectedEvidenceIds]
  );

  const collectedEvidence = useMemo(
    () => caseData.evidence.filter((e) => collectedSet.has(e.id)),
    [caseData.evidence, collectedSet]
  );

  const canDeduce = progress.collectedEvidenceIds.length >= caseData.requiredEvidenceCount;

  const selectSuspect = (id: string) => {
    const s = caseData.suspects.find((item) => item.id === id);
    if (!s) return;
    audioEngine.playClick();
    setActiveSuspectId(id);
    const brokenDialogue = s.dialogues.find((d) => progress.contradictionsFound.includes(d.id));
    setActiveExpression(
      brokenDialogue ? brokenDialogue.contradictionExpression ?? 'fearful' : s.defaultExpression
    );
    setDialogueText(
      brokenDialogue ? brokenDialogue.contradictionReplyBn ?? s.statementSummaryBn : s.statementSummaryBn
    );
    setDialogueBanner(brokenDialogue ? brokenDialogue.contradictionNoteBn ?? null : null);
    setActiveDialogueId(brokenDialogue?.id ?? null);
    setPresentingDialogueId(null);
  };

  const collectEvidence = (ev: EvidenceItem) => {
    if (!collectedSet.has(ev.id)) {
      audioEngine.playClueFound();
      onUpdateProgress((prev) => ({
        ...prev,
        collectedEvidenceIds: [...prev.collectedEvidenceIds, ev.id],
      }));
      showToast(
        language === 'bn' ? `প্রমাণ সংগৃহীত: ${ev.nameBn}` : `Evidence collected: ${ev.nameEn}`
      );
    } else {
      audioEngine.playClick();
    }
    setSelectedEvidence(ev);
  };

  const photographEvidence = (ev: EvidenceItem) => {
    audioEngine.playCameraShutter();
    if (!progress.photographedIds.includes(ev.id)) {
      onUpdateProgress((prev) => ({
        ...prev,
        photographedIds: [...prev.photographedIds, ev.id],
        collectedEvidenceIds: prev.collectedEvidenceIds.includes(ev.id)
          ? prev.collectedEvidenceIds
          : [...prev.collectedEvidenceIds, ev.id],
      }));
    }
    showToast(
      language === 'bn' ? `প্রমাণের ছবি সংরক্ষিত: ${ev.nameBn}` : `Photographed: ${ev.nameEn}`
    );
  };

  const askDialogue = (dialogueId: string) => {
    if (!activeSuspect) return;
    const dlg = activeSuspect.dialogues.find((d) => d.id === dialogueId);
    if (!dlg) return;
    audioEngine.playClick();
    const alreadyExposed = progress.contradictionsFound.includes(dialogueId);
    const customClip =
      caseOverride?.suspects?.[activeSuspect.id]?.dialogues?.[dialogueId]?.voiceClipUrl;
    setActiveDialogueId(dialogueId);
    if (alreadyExposed && dlg.contradictionReplyBn) {
      setActiveExpression(dlg.contradictionExpression ?? 'broken');
      setDialogueText(dlg.contradictionReplyBn);
      setDialogueBanner(dlg.contradictionNoteBn ?? 'অসঙ্গতি ইতিমধ্যেই উদ্ঘাটিত হয়েছে।');
      setPresentingDialogueId(null);
      audioEngine.playCustomAudio(customClip, dlg.contradictionReplyBn);
      return;
    }
    setActiveExpression(dlg.replyExpression);
    setDialogueText(dlg.replyBn);
    setDialogueBanner(null);
    audioEngine.playCustomAudio(customClip, dlg.replyBn);
    if (!progress.askedDialogueIds.includes(dialogueId)) {
      onUpdateProgress((prev) => ({
        ...prev,
        askedDialogueIds: [...prev.askedDialogueIds, dialogueId],
      }));
    }
    if (dlg.contradictionEvidenceId) {
      setPresentingDialogueId(dialogueId);
    } else {
      setPresentingDialogueId(null);
    }
  };

  const presentEvidence = (evidenceId: string) => {
    if (!activeSuspect || !presentingDialogueId) return;
    const dlg = activeSuspect.dialogues.find((d) => d.id === presentingDialogueId);
    if (!dlg) return;

    if (dlg.contradictionEvidenceId === evidenceId) {
      audioEngine.playContradiction();
      setActiveExpression(dlg.contradictionExpression ?? 'shocked');
      setDialogueText(dlg.contradictionReplyBn ?? dlg.replyBn);
      setDialogueBanner(dlg.contradictionNoteBn ?? 'অসঙ্গতি ধরা পড়েছে!');
      const customClip =
        caseOverride?.suspects?.[activeSuspect.id]?.dialogues?.[dlg.id]?.voiceClipUrl;
      audioEngine.playCustomAudio(customClip, dlg.contradictionReplyBn ?? '');
      if (!progress.contradictionsFound.includes(dlg.id)) {
        onUpdateProgress((prev) => ({
          ...prev,
          contradictionsFound: [...prev.contradictionsFound, dlg.id],
        }));
      }
      setPresentingDialogueId(null);
      showToast(language === 'bn' ? 'মিথ্যার অসঙ্গতি উদ্ঘাটিত!' : 'Contradiction Exposed!');
    } else {
      audioEngine.playWrong();
      setDialogueBanner(
        language === 'bn'
          ? 'এই প্রমাণটি এই বক্তব্যের সাথে সরাসরি বিরোধ তৈরি করে না। অন্য প্রমাণ চেষ্টা করুন।'
          : 'This evidence does not directly contradict this statement.'
      );
    }
  };

  const revealNextHint = () => {
    const nextIdx = Math.min(caseData.hintsBn.length - 1, hintIndex + 1);
    if (nextIdx > hintIndex) {
      audioEngine.playClick();
      setHintIndex(nextIdx);
      onUpdateProgress((prev) => ({
        ...prev,
        hintsUsed: Math.max(prev.hintsUsed, nextIdx + 1),
      }));
    }
  };

  const handleBoardNodeClick = (nodeId: string) => {
    audioEngine.playClick();
    if (!boardSelectedId) {
      setBoardSelectedId(nodeId);
      return;
    }
    if (boardSelectedId === nodeId) {
      setBoardSelectedId(null);
      return;
    }
    const exists = progress.boardConnections.some(
      (conn) =>
        (conn.fromId === boardSelectedId && conn.toId === nodeId) ||
        (conn.fromId === nodeId && conn.toId === boardSelectedId)
    );
    if (exists) {
      onUpdateProgress((prev) => ({
        ...prev,
        boardConnections: prev.boardConnections.filter(
          (conn) =>
            !(
              (conn.fromId === boardSelectedId && conn.toId === nodeId) ||
              (conn.fromId === nodeId && conn.toId === boardSelectedId)
            )
        ),
      }));
    } else {
      audioEngine.playClueFound();
      onUpdateProgress((prev) => ({
        ...prev,
        boardConnections: [
          ...prev.boardConnections,
          { id: `${boardSelectedId}-${nodeId}`, fromId: boardSelectedId, toId: nodeId },
        ],
      }));
    }
    setBoardSelectedId(null);
  };

  const submitDeduction = () => {
    if (!canDeduce || submittingRef.current) return;
    if (!whatId || !whoId || !whyId || !proofId) {
      setDeductionFeedback(
        language === 'bn'
          ? 'চূড়ান্ত রায় দেওয়ার আগে চারটি প্রশ্নেরই উত্তর নির্বাচন করুন।'
          : 'Please answer all four deduction questions first.'
      );
      return;
    }

    submittingRef.current = true;
    const d = caseData.deduction;
    const isCorrect =
      whatId === d.correctWhatId &&
      whoId === d.correctWhoId &&
      whyId === d.correctWhyId &&
      proofId === d.correctProofId;

    if (isCorrect) {
      audioEngine.playCaseSolved();
      const penalties = progress.wrongAttempts + (progress.hintsUsed > 1 ? 1 : 0);
      const stars = Math.max(2, 5 - penalties);
      const earned = Math.max(
        120,
        caseData.pointsReward - progress.wrongAttempts * 40 - progress.hintsUsed * 25
      );
      setSolvedResult({ stars, earned });
      onSolveCase(stars, earned);
      setDeductionFeedback(null);
      setShowSolvedModal(true);
    } else {
      audioEngine.playWrong();
      onUpdateProgress((prev) => ({ ...prev, wrongAttempts: prev.wrongAttempts + 1 }));
      const wrongParts: string[] = [];
      if (whatId !== d.correctWhatId) wrongParts.push(language === 'bn' ? 'কী ঘটেছে' : 'What');
      if (whoId !== d.correctWhoId) wrongParts.push(language === 'bn' ? 'কে দায়ী' : 'Who');
      if (whyId !== d.correctWhyId) wrongParts.push(language === 'bn' ? 'কেন ঘটেছে' : 'Why');
      if (proofId !== d.correctProofId) wrongParts.push(language === 'bn' ? 'কোন প্রমাণ' : 'Proof');
      setDeductionFeedback(
        language === 'bn'
          ? `আপনার বিশ্লেষণে কিছু ত্রুটি আছে (${wrongParts.join(', ')})। ডায়েরি ও প্রমাণগুলো আবার পরীক্ষা করে পুনরায় চেষ্টা করুন।`
          : `Mismatch in: ${wrongParts.join(', ')}. Review your notebook and evidence, then try again.`
      );
    }
    window.setTimeout(() => {
      submittingRef.current = false;
    }, 250);
  };

  const backdropSrc = getBackdropSrc(caseData);

  // Build board layout coordinates cleanly
  const boardNodes = useMemo(() => {
    const left = collectedEvidence.map((ev, i) => ({
      id: ev.id,
      title: ev.nameBn,
      subtitle: ev.categoryBn,
      kind: 'evidence' as const,
      x: 20,
      y: 18 + (i * 68) / Math.max(1, collectedEvidence.length - 1 || 1),
    }));
    const right = caseData.suspects.map((s, i) => ({
      id: s.id,
      title: s.nameBn,
      subtitle: s.roleBn,
      kind: 'suspect' as const,
      x: 80,
      y: 18 + (i * 68) / Math.max(1, caseData.suspects.length - 1 || 1),
    }));
    return [...left, ...right];
  }, [collectedEvidence, caseData.suspects]);

  const navTabs: { id: InvestigationTab; labelBn: string; labelEn: string; icon: typeof Eye }[] = [
    { id: 'scene', labelBn: 'ঘটনাস্থল', labelEn: 'Scene', icon: MapPin },
    { id: 'interrogate', labelBn: 'জেরা', labelEn: 'Interrogate', icon: MessageSquare },
    { id: 'board', labelBn: 'বোর্ড', labelEn: 'Board', icon: LayoutGrid },
    { id: 'notebook', labelBn: 'ডায়েরি', labelEn: 'Notebook', icon: BookOpen },
    { id: 'deduce', labelBn: 'চূড়ান্ত রায়', labelEn: 'Deduce', icon: Scale },
  ];

  const suspectSuspicion = activeSuspect
    ? Math.min(
        100,
        progress.contradictionsFound.filter((id) =>
          activeSuspect.dialogues.some((d) => d.id === id)
        ).length * 48
      )
    : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#0d0e11] text-[#ece8df]">
      {/* Compact Sticky Top Bar (well under 15% mobile height) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-white/10 bg-[#0d0e11]/95 px-3 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            onClick={onBack}
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-md border border-white/10 text-[#ece8df] transition hover:border-[#b59352] cursor-pointer"
            aria-label={language === 'bn' ? 'ফিরে যান' : 'Back'}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <p className="truncate font-mono text-[11px] text-[#b59352] tabular-nums">
              CASE {String(caseData.number).padStart(3, '0')} · {toBengaliDigits(progress.collectedEvidenceIds.length)}/{toBengaliDigits(caseData.evidence.length)} প্রমাণ
            </p>
            <h1 className="truncate font-display text-base font-semibold leading-tight sm:text-lg">
              {language === 'bn' ? caseData.titleBn : caseData.titleEn}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() =>
              audioEngine.playCustomAudio(caseOverride?.introVoiceClipUrl, caseData.introNarrationBn)
            }
            className="flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/10 px-2.5 text-xs text-[#cfc8ba] transition hover:border-[#b59352] cursor-pointer"
            title={language === 'bn' ? 'বাংলা বর্ণনা শুনুন' : 'Play Narration'}
            aria-label={language === 'bn' ? 'বাংলা বর্ণনা শুনুন' : 'Play Narration'}
          >
            <AudioLines className="h-4 w-4 text-[#b59352]" />
            <span className="hidden sm:inline">{language === 'bn' ? 'বর্ণনা' : 'Voice'}</span>
          </button>
          <button
            onClick={revealNextHint}
            className="flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/10 px-2.5 text-xs text-[#cfc8ba] transition hover:border-[#b59352] cursor-pointer"
            title={language === 'bn' ? 'ইঙ্গিত নিন' : 'Hint'}
          >
            <HelpCircle className="h-4 w-4 text-[#b59352]" />
            <span className="hidden sm:inline">{language === 'bn' ? 'ইঙ্গিত' : 'Hint'}</span>
          </button>
          <button
            onClick={onToggleMute}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-white/10 text-[#cfc8ba] transition hover:border-[#b59352] cursor-pointer"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Hint Drawer */}
      {hintIndex >= 0 && (
        <div className="border-b border-[#b59352]/25 bg-[#181611] px-4 py-2.5 text-xs text-[#e8d9b7] sm:px-6">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <p>
              <strong className="text-[#b59352]">
                {language === 'bn' ? `ইঙ্গিত ${toBengaliDigits(hintIndex + 1)}:` : `Hint ${hintIndex + 1}:`}
              </strong>{' '}
              {caseData.hintsBn[hintIndex]}
            </p>
            <button
              onClick={() => setHintIndex(-1)}
              className="shrink-0 text-[#b59352] hover:underline cursor-pointer"
            >
              {language === 'bn' ? 'বন্ধ করুন' : 'Hide'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 pb-24 sm:px-6 sm:pb-6">
        {/* Desktop Segmented Navigation */}
        <div className="mb-4 hidden items-center gap-1 rounded-lg bg-[#14161c] p-1 sm:flex">
          {navTabs.map(({ id, labelBn, labelEn, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                audioEngine.playClick();
                audioEngine.stopSpeech();
                setTab(id);
              }}
              className={`flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition cursor-pointer whitespace-nowrap ${
                tab === id
                  ? 'bg-[#b59352] text-[#0d0e11]'
                  : 'text-[#b9b3a7] hover:bg-white/5 hover:text-[#ece8df]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{language === 'bn' ? labelBn : labelEn}</span>
            </button>
          ))}
        </div>

        {/* Toast notification */}
        {toast && (
          <div className="fixed top-20 right-4 z-50 rounded-md border border-[#b59352]/50 bg-[#171511] px-4 py-2.5 text-sm font-medium text-[#f2dfb5] shadow-xl">
            {toast}
          </div>
        )}

        {/* TAB 1: CRIME SCENE INVESTIGATION */}
        {tab === 'scene' && (
          <div className="space-y-4 animate-fade-up">
            <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0b0c0f]">
              <div
                className={`relative aspect-[16/10] w-full overflow-hidden transition-transform duration-500 sm:aspect-[16/9] ${
                  forensicLens ? 'scale-[1.06]' : 'scale-100'
                }`}
              >
                <img
                  src={backdropSrc}
                  alt={caseData.locationBn}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition duration-500 ${
                    forensicLens ? 'contrast-115 brightness-90 saturate-75' : 'brightness-90'
                  }`}
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 48%, transparent 50%, rgba(8,9,12,0.58) 100%)',
                  }}
                />
                <AtmosphereCanvas mode={caseData.weatherEffect} graphicsMode={graphicsMode} />

                {/* Interactive Clue Markers */}
                {caseData.evidence.map((ev) => {
                  const found = collectedSet.has(ev.id);
                  if (ev.hidden && !forensicLens && !found) return null;
                  return (
                    <button
                      key={ev.id}
                      onClick={() => collectEvidence(ev)}
                      style={{ left: `${ev.x}%`, top: `${ev.y}%` }}
                      className={`group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 transition duration-200 cursor-pointer ${
                        found
                          ? 'border-[#b59352] bg-[#b59352]/25 text-[#f4dfb1]'
                          : 'border-[#c43a3a] bg-[#0d0e11]/75 text-[#ffdddd] hover:scale-110'
                      }`}
                      aria-label={ev.nameBn}
                    >
                      {found ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : ev.method === 'fingerprint' ? (
                        <Fingerprint className="h-5 w-5" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#0d0e11]/95 px-2 py-1 text-[11px] text-[#f2ede2] shadow group-hover:block">
                        {ev.nameBn}
                      </span>
                    </button>
                  );
                })}

                {/* Top-left scene controls */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 sm:p-4">
                  <div className="rounded bg-[#0d0e11]/80 px-3 py-1.5 text-xs text-[#dfd9cc]">
                    {caseData.locationBn} · {caseData.dateBn}
                  </div>
                  <button
                    onClick={() => {
                      audioEngine.playClick();
                      setForensicLens((v) => !v);
                    }}
                    className={`pointer-events-auto flex min-h-[40px] items-center gap-2 rounded-md border px-3 text-xs font-medium transition cursor-pointer ${
                      forensicLens
                        ? 'border-[#b59352] bg-[#b59352] text-[#0d0e11]'
                        : 'border-white/25 bg-[#0d0e11]/80 text-[#ece8df] hover:border-[#b59352]'
                    }`}
                  >
                    <Eye className="h-4 w-4" />
                    <span>
                      {forensicLens
                        ? language === 'bn'
                          ? 'লেন্স চালু'
                          : 'Lens On'
                        : language === 'bn'
                          ? 'ফরেনসিক লেন্স'
                          : 'Forensic Lens'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Narration + Evidence Inspection Drawer */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-lg border border-white/10 bg-[#14161c] p-4 lg:col-span-7">
                <p className="text-xs font-medium text-[#b59352]">
                  {language === 'bn' ? 'ঘটনার বিবরণ' : 'Scene Briefing'}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#ddd7cb]">
                  {caseData.introNarrationBn}
                </p>
                <p className="mt-3 text-xs text-[#a59f93]">
                  <strong className="text-[#ece8df]">
                    {language === 'bn' ? 'পরামর্শ: ' : 'Tip: '}
                  </strong>
                  {language === 'bn'
                    ? 'লুকিয়ে থাকা প্রমাণ খুঁজে পেতে “ফরেনসিক লেন্স” চালু করুন এবং লাল চিহ্নে ট্যাপ করুন।'
                    : 'Enable Forensic Lens to reveal hidden clues and tap crimson markers.'}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {caseData.evidence.map((ev) => {
                    const found = collectedSet.has(ev.id);
                    const lockedHidden = !!ev.hidden && !found && !forensicLens;
                    return (
                      <button
                        key={ev.id}
                        onClick={() => {
                          if (lockedHidden) {
                            audioEngine.playClick();
                            setForensicLens(true);
                            showToast(
                              language === 'bn'
                                ? 'ফরেনসিক লেন্স চালু হয়েছে—এবার ঘটনাস্থলে লুকানো সূত্রটি খুঁজুন!'
                                : 'Forensic Lens enabled—locate the hidden clue in the scene!'
                            );
                            return;
                          }
                          collectEvidence(ev);
                        }}
                        className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs transition cursor-pointer ${
                          found
                            ? 'border-[#b59352]/60 bg-[#211d16] text-[#f0dca8]'
                            : lockedHidden
                              ? 'border-[#c43a3a]/40 bg-[#1a1213] text-[#d9a7a7] hover:border-[#b59352]/60'
                              : 'border-white/10 bg-[#101217] text-[#9b9588] hover:border-white/25'
                        }`}
                      >
                        {found ? ev.nameBn : ev.hidden ? 'লুকানো সূত্র (লেন্স)' : ev.nameBn}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#14161c] p-4 lg:col-span-5">
                {selectedEvidence ? (
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#b59352]">
                          {selectedEvidence.categoryBn} · {selectedEvidence.timestampBn}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-semibold text-[#f4efe4]">
                          {selectedEvidence.nameBn}
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedEvidence(null)}
                        className="rounded p-1 text-[#9b9588] hover:text-white cursor-pointer"
                        aria-label="Close"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#d9d3c7]">
                      {selectedEvidence.descriptionBn}
                    </p>
                    <p className="mt-3 rounded-md bg-[#1d1914] p-3 text-xs leading-relaxed text-[#e5cfa0]">
                      <strong>ফরেনসিক নোট:</strong> {selectedEvidence.forensicNoteBn}
                    </p>
                    <button
                      onClick={() => photographEvidence(selectedEvidence)}
                      className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#b59352]/50 bg-[#1f1c16] text-xs font-medium text-[#f2dfb5] transition hover:bg-[#2a251c] cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                      <span>
                        {progress.photographedIds.includes(selectedEvidence.id)
                          ? language === 'bn'
                            ? 'ছবি সংরক্ষিত আছে'
                            : 'Photo Saved'
                          : language === 'bn'
                            ? 'প্রমাণের ছবি তুলুন'
                            : 'Photograph Evidence'}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="flex h-full min-h-[160px] flex-col items-center justify-center text-center text-sm text-[#9b9588]">
                    <Fingerprint className="mb-2 h-8 w-8 text-[#b59352]/60" />
                    <p>
                      {language === 'bn'
                        ? 'বিস্তারিত ফরেনসিক রিপোর্ট দেখতে ঘটনাস্থলের কোনো প্রমাণে ট্যাপ করুন।'
                        : 'Select any clue marker on the scene to inspect forensic details.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SUSPECT INTERROGATION */}
        {tab === 'interrogate' && activeSuspect && (
          <div className="space-y-4 animate-fade-up">
            {/* Suspect Selector Strip */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {caseData.suspects.map((s) => {
                const isActive = s.id === activeSuspect.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => selectSuspect(s.id)}
                    className={`flex min-h-[54px] shrink-0 items-center gap-3 rounded-md border px-3 py-2 text-left transition cursor-pointer ${
                      isActive
                        ? 'border-[#b59352] bg-[#1d1a14] text-[#f5eedc]'
                        : 'border-white/10 bg-[#14161c] text-[#b9b3a7] hover:border-white/25'
                    }`}
                  >
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded border border-white/10 bg-[#232630]">
                      <img
                        src={
                          getSuspectPortraitOverride(caseData.id, s.id) ||
                          selectCharacterAsset(s).filePath
                        }
                        alt={s.nameBn}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium leading-tight whitespace-nowrap">
                        {language === 'bn' ? s.nameBn : s.nameEn}
                      </p>
                      <p className="text-[11px] text-[#9b9588] whitespace-nowrap">{s.roleBn}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Realistic Portrait & Micro-Expression Panel */}
              <div className="space-y-3 lg:col-span-5">
                <SuspectPortrait
                  suspect={activeSuspect}
                  expression={activeExpression}
                  language={language}
                  graphicsMode={graphicsMode}
                  suspicionLevel={suspectSuspicion}
                  overrideSrc={getSuspectPortraitOverride(caseData.id, activeSuspect.id)}
                />
                <div className="rounded-lg border border-white/10 bg-[#14161c] p-4 text-xs leading-relaxed text-[#b9b3a7]">
                  <p className="text-[#ece8df]">
                    <strong>{language === 'bn' ? 'পরিচিতি:' : 'Bio:'}</strong> {activeSuspect.bioBn}
                  </p>
                  <p className="mt-2">
                    <strong className="text-[#d4ae66]">
                      {language === 'bn' ? 'অ্যালিবাই:' : 'Alibi:'}
                    </strong>{' '}
                    {activeSuspect.alibiBn}
                  </p>
                </div>
              </div>

              {/* Interrogation Dialogue & Present Evidence */}
              <div className="flex flex-col justify-between gap-4 rounded-lg border border-white/10 bg-[#14161c] p-4 sm:p-5 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9b9588]">
                    <span>
                      {language === 'bn' ? 'জেরা কক্ষ' : 'Interrogation Room'} ·{' '}
                      <span style={{ color: EXPRESSION_META[activeExpression].accent }}>
                        {EXPRESSION_META[activeExpression].labelBn}
                      </span>
                    </span>
                    <button
                      onClick={() => {
                        const clip = activeDialogueId
                          ? caseOverride?.suspects?.[activeSuspect.id]?.dialogues?.[activeDialogueId]
                              ?.voiceClipUrl
                          : undefined;
                        audioEngine.playCustomAudio(clip, dialogueText);
                      }}
                      className="flex items-center gap-1 text-[#b59352] hover:underline cursor-pointer"
                    >
                      <AudioLines className="h-3.5 w-3.5" />
                      <span>{language === 'bn' ? 'শুনুন' : 'Read'}</span>
                    </button>
                  </div>

                  <blockquote className="mt-3 rounded-lg bg-[#0d0e11] p-4 font-display text-base leading-relaxed text-[#f2ede2] sm:text-lg">
                    “{dialogueText}”
                  </blockquote>

                  {dialogueBanner && (
                    <div className="mt-3 rounded-md border border-[#b83232]/50 bg-[#2a1516] px-4 py-2.5 text-sm text-[#f7d0d0]">
                      {dialogueBanner}
                    </div>
                  )}

                  {/* Question Choices */}
                  <div className="mt-5 space-y-2">
                    <p className="text-xs font-medium text-[#b59352]">
                      {language === 'bn' ? 'প্রশ্ন নির্বাচন করুন' : 'Ask a question'}
                    </p>
                    {activeSuspect.dialogues.map((d) => {
                      const foundContra = progress.contradictionsFound.includes(d.id);
                      const asked = progress.askedDialogueIds.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          onClick={() => askDialogue(d.id)}
                          className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-left text-sm transition cursor-pointer ${
                            presentingDialogueId === d.id
                              ? 'border-[#b59352] bg-[#211d15] text-[#f5e4bc]'
                              : 'border-white/10 bg-[#101217] text-[#ddd7cb] hover:border-[#b59352]/50'
                          }`}
                        >
                          <span>{language === 'bn' ? d.questionBn : d.questionEn}</span>
                          {foundContra ? (
                            <span className="shrink-0 text-xs text-[#e06c6c]">অসঙ্গতি</span>
                          ) : asked ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#b59352]" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Present Evidence Section */}
                {presentingDialogueId && (
                  <div className="rounded-md border border-[#b59352]/40 bg-[#1a1712] p-3.5">
                    <p className="text-xs font-medium text-[#e5cfa0]">
                      {language === 'bn'
                        ? 'মিথ্যা ধরতে সংগৃহীত প্রমাণ উপস্থাপন করুন:'
                        : 'Present collected evidence to expose a contradiction:'}
                    </p>
                    {collectedEvidence.length === 0 ? (
                      <p className="mt-2 text-xs text-[#a8a296]">
                        {language === 'bn'
                          ? 'প্রথমে ঘটনাস্থল থেকে প্রমাণ সংগ্রহ করুন।'
                          : 'Collect evidence from the crime scene first.'}
                      </p>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {collectedEvidence.map((ev) => (
                          <button
                            key={ev.id}
                            onClick={() => presentEvidence(ev.id)}
                            className="min-h-[38px] rounded border border-[#b59352]/50 bg-[#0d0e11] px-3 py-1.5 text-xs font-medium text-[#f2dfb5] transition hover:bg-[#b59352] hover:text-[#0d0e11] cursor-pointer"
                          >
                            {ev.nameBn}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EVIDENCE BOARD */}
        {tab === 'board' && (
          <div className="space-y-4 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#f4efe4]">
                  {language === 'bn' ? 'প্রমাণের বোর্ড' : 'Evidence Board'}
                </h2>
                <p className="text-xs text-[#a8a296]">
                  {language === 'bn'
                    ? 'একটি প্রমাণ ও একটি সন্দেহভাজন নির্বাচন করে লাল সুতোয় সংযোগ তৈরি করুন (বা আবার ক্লিক করে মুছে দিন)।'
                    : 'Click two nodes to link or unlink clues with crimson thread.'}
                </p>
              </div>
              <span className="font-mono text-xs text-[#b59352] tabular-nums">
                {toBengaliDigits(progress.boardConnections.length)} সংযোগ
              </span>
            </div>

            {collectedEvidence.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#14161c] p-12 text-center text-sm text-[#9b9588]">
                {language === 'bn'
                  ? 'বোর্ডে সূত্র সাজাতে আগে ঘটনাস্থল থেকে প্রমাণ সংগ্রহ করুন।'
                  : 'Collect evidence from the crime scene first to pin clues here.'}
              </div>
            ) : (
              <div
                className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-[#121110]"
                style={{
                  minHeight: `${Math.max(460, Math.max(collectedEvidence.length, caseData.suspects.length) * 102)}px`,
                }}
              >
                {graphicsMode === 'high' && (
                  <div className="film-grain pointer-events-none absolute inset-0 opacity-70" />
                )}
                {/* SVG crimson yarn lines */}
                <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                  {progress.boardConnections.map((conn) => {
                    const a = boardNodes.find((n) => n.id === conn.fromId);
                    const b = boardNodes.find((n) => n.id === conn.toId);
                    if (!a || !b) return null;
                    return (
                      <line
                        key={conn.id}
                        x1={`${a.x}%`}
                        y1={`${a.y}%`}
                        x2={`${b.x}%`}
                        y2={`${b.y}%`}
                        stroke="#a83232"
                        strokeWidth="2"
                        strokeOpacity="0.85"
                      />
                    );
                  })}
                </svg>

                {boardNodes.map((node) => {
                  const isSelected = boardSelectedId === node.id;
                  const isLinked = progress.boardConnections.some(
                    (c) => c.fromId === node.id || c.toId === node.id
                  );
                  return (
                    <button
                      key={node.id}
                      onClick={() => handleBoardNodeClick(node.id)}
                      aria-pressed={isSelected}
                      style={{ left: `${node.x}%`, top: `${node.y}%` }}
                      className={`absolute w-[128px] -translate-x-1/2 -translate-y-1/2 rounded-md border p-2.5 text-left shadow-lg transition sm:w-[196px] sm:p-3 cursor-pointer ${
                        isSelected
                          ? 'z-20 scale-105 border-[#b59352] bg-[#241f16]'
                          : isLinked
                            ? 'z-10 border-[#a83232]/70 bg-[#1d1717]'
                            : 'z-10 border-white/15 bg-[#17191f] hover:border-[#b59352]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] text-[#b59352]">
                        <span>{node.kind === 'evidence' ? 'প্রমাণ' : 'সন্দেহভাজন'}</span>
                        {isLinked && <Link2 className="h-3 w-3 text-[#d15c5c]" />}
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-[#f2ede2] sm:text-sm">
                        {node.title}
                      </p>
                      <p className="truncate text-[10px] text-[#9b9588]">{node.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: DETECTIVE NOTEBOOK */}
        {tab === 'notebook' && (
          <div className="grid grid-cols-1 gap-4 animate-fade-up lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-lg border border-white/10 bg-[#14161c] p-4 sm:p-5">
                <h2 className="font-display text-lg font-semibold text-[#f4efe4]">
                  {language === 'bn' ? 'তদন্তের লক্ষ্য ও সময়রেখা' : 'Objectives & Timeline'}
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-[#cfc8ba]">
                  {caseData.objectivesBn.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-0.5 font-mono text-xs text-[#b59352]">
                        {toBengaliDigits(idx + 1)}.
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <h3 className="text-xs font-medium text-[#b59352]">
                    {language === 'bn' ? 'ঘটনার সময়রেখা' : 'Case Timeline'}
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {caseData.timeline.map((t) => (
                      <div
                        key={t.id}
                        className={`flex items-start gap-3 rounded-md p-2.5 text-xs ${
                          t.isDisputed ? 'bg-[#281818] text-[#f2c9c9]' : 'bg-[#0f1116] text-[#d2ccc0]'
                        }`}
                      >
                        <span className="shrink-0 font-mono text-[#b59352] tabular-nums">
                          {t.timeBn}
                        </span>
                        <div>
                          <p>{t.eventBn}</p>
                          <p className="mt-0.5 text-[11px] text-[#9b9588]">
                            সূত্র: {t.sourceBn}
                            {t.isDisputed ? ' · বিতর্কিত সময়' : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#14161c] p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold text-[#f4efe4]">
                  {language === 'bn' ? 'ব্যক্তিগত তদন্ত নোট' : 'Personal Field Notes'}
                </h3>
                <textarea
                  value={progress.notes}
                  onChange={(e) =>
                    onUpdateProgress((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  rows={5}
                  placeholder={
                    language === 'bn'
                      ? 'এখানে আপনার পর্যবেক্ষণ ও সন্দেহের তালিকা লিখে রাখুন (স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে)...'
                      : 'Record your deductions here (autosaved)...'
                  }
                  className="mt-3 w-full rounded-md border border-white/10 bg-[#0d0e11] p-3 text-sm leading-relaxed text-[#ece8df] placeholder-[#736e65] focus:border-[#b59352] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-lg border border-white/10 bg-[#14161c] p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold text-[#f4efe4]">
                  {language === 'bn' ? 'ভুক্তভোগীর পরিচিতি' : 'Victim / Subject Profile'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#cfc8ba]">
                  {caseData.victimProfileBn}
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#14161c] p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold text-[#f4efe4]">
                  {language === 'bn'
                    ? `সংগৃহীত প্রমাণ (${toBengaliDigits(collectedEvidence.length)})`
                    : `Collected Evidence (${collectedEvidence.length})`}
                </h3>
                {collectedEvidence.length === 0 ? (
                  <p className="mt-2 text-xs text-[#9b9588]">
                    {language === 'bn'
                      ? 'এখনো কোনো প্রমাণ সংগ্রহ করা হয়নি।'
                      : 'No evidence collected yet.'}
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {collectedEvidence.map((ev) => (
                      <div key={ev.id} className="rounded-md bg-[#0f1116] p-3 text-xs">
                        <p className="font-semibold text-[#f2dfb5]">{ev.nameBn}</p>
                        <p className="mt-1 text-[#b5b0a5]">{ev.forensicNoteBn}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {onRestartCase && (
                <div className="rounded-lg border border-white/10 bg-[#14161c] p-4">
                  {!confirmRestart ? (
                    <button
                      onClick={() => setConfirmRestart(true)}
                      className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md border border-white/15 px-3 text-xs text-[#cfc8ba] transition hover:border-[#b83232]/60 hover:text-[#f2c9c9] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{language === 'bn' ? 'এই কেস পুনরায় শুরু করুন' : 'Restart This Case'}</span>
                    </button>
                  ) : (
                    <div className="space-y-2 text-center">
                      <p className="text-xs text-[#e5c1c1]">
                        {language === 'bn'
                          ? 'এই কেসের বর্তমান সূত্র ও জেরা মুছে আবার শুরু করবেন?'
                          : 'Reset collected clues and dialogue for this case?'}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            audioEngine.playClick();
                            setConfirmRestart(false);
                            onRestartCase();
                          }}
                          className="min-h-[38px] flex-1 rounded-md bg-[#9e2a2b] text-xs font-semibold text-white cursor-pointer"
                        >
                          {language === 'bn' ? 'নিশ্চিত করুন' : 'Confirm'}
                        </button>
                        <button
                          onClick={() => setConfirmRestart(false)}
                          className="min-h-[38px] flex-1 rounded-md border border-white/15 text-xs text-[#ccc6ba] cursor-pointer"
                        >
                          {language === 'bn' ? 'বাতিল' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: FINAL DEDUCTION */}
        {tab === 'deduce' && (
          <div className="animate-fade-up">
            {!canDeduce ? (
              <div className="rounded-xl border border-white/10 bg-[#14161c] p-8 text-center">
                <Scale className="mx-auto h-10 w-10 text-[#b59352]/70" />
                <h2 className="mt-3 font-display text-xl font-semibold text-[#f4efe4]">
                  {language === 'bn'
                    ? 'আরও প্রমাণ প্রয়োজন'
                    : 'More Evidence Required'}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#a8a296]">
                  {language === 'bn'
                    ? `চূড়ান্ত রায় দেওয়ার আগে ঘটনাস্থল থেকে অন্তত ${toBengaliDigits(caseData.requiredEvidenceCount)}টি প্রমাণ সংগ্রহ করুন। বর্তমানে সংগৃহীত: ${toBengaliDigits(progress.collectedEvidenceIds.length)}টি।`
                    : `Collect at least ${caseData.requiredEvidenceCount} pieces of evidence before submitting your final deduction.`}
                </p>
                <button
                  onClick={() => setTab('scene')}
                  className="mt-5 min-h-[44px] rounded-md bg-[#b59352] px-6 py-2.5 text-sm font-semibold text-[#0d0e11] transition hover:bg-[#cba764] cursor-pointer"
                >
                  {language === 'bn' ? 'ঘটনাস্থলে ফিরে যান' : 'Return to Crime Scene'}
                </button>
              </div>
            ) : (
              <div className="space-y-5 rounded-xl border border-white/10 bg-[#14161c] p-5 sm:p-7">
                <div className="border-b border-white/10 pb-4">
                  <h2 className="font-display text-2xl font-semibold text-[#f4efe4]">
                    {language === 'bn' ? 'চূড়ান্ত তদন্ত প্রতিবেদন' : 'Final Deduction'}
                  </h2>
                  <p className="mt-1 text-sm text-[#a8a296]">
                    {language === 'bn'
                      ? 'প্রমাণ ও জেরার ভিত্তিতে চারটি প্রশ্নের সঠিক উত্তর নির্ধারণ করুন। ভুল উত্তর আপনার রেটিং কমাবে, তবে তদন্ত বন্ধ হবে না।'
                      : 'Select the four conclusions supported by the evidence.'}
                  </p>
                </div>

                {(
                  [
                    {
                      title: language === 'bn' ? '১. কী ঘটেছিল?' : '1. What happened?',
                      opts: caseData.deduction.whatOptions,
                      val: whatId,
                      set: setWhatId,
                    },
                    {
                      title: language === 'bn' ? '২. কে দায়ী?' : '2. Who is responsible?',
                      opts: caseData.deduction.whoOptions,
                      val: whoId,
                      set: setWhoId,
                    },
                    {
                      title: language === 'bn' ? '৩. কেন ঘটেছিল?' : '3. What was the motive?',
                      opts: caseData.deduction.whyOptions,
                      val: whyId,
                      set: setWhyId,
                    },
                    {
                      title: language === 'bn' ? '৪. কোন প্রমাণটি মূল ভিত্তি?' : '4. Which evidence proves it?',
                      opts: caseData.deduction.proofOptions,
                      val: proofId,
                      set: setProofId,
                    },
                  ] as const
                ).map((block) => (
                  <div key={block.title}>
                    <h3 className="text-sm font-semibold text-[#d4ae66]">{block.title}</h3>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {block.opts.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => {
                            audioEngine.playClick();
                            block.set(opt.id);
                          }}
                          className={`min-h-[48px] rounded-md border px-4 py-2.5 text-left text-sm transition cursor-pointer ${
                            block.val === opt.id
                              ? 'border-[#b59352] bg-[#241f15] text-[#f5eedc]'
                              : 'border-white/10 bg-[#0d0e11] text-[#ccc6ba] hover:border-white/25'
                          }`}
                        >
                          {opt.labelBn}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {deductionFeedback && (
                  <div className="rounded-md border border-[#b83232]/60 bg-[#2a1516] px-4 py-3 text-sm text-[#f7d0d0]">
                    {deductionFeedback}
                  </div>
                )}

                <button
                  onClick={submitDeduction}
                  className="min-h-[50px] w-full rounded-md bg-[#b59352] px-6 py-3 text-base font-semibold text-[#0d0e11] transition hover:bg-[#cba764] cursor-pointer"
                >
                  {language === 'bn' ? 'চূড়ান্ত রায় জমা দিন' : 'Submit Final Deduction'}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Thumb Navigation (<= 15% height) */}
      <nav
        aria-label="Investigation Tabs"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/10 bg-[#0d0e11]/95 px-1 py-1.5 sm:hidden"
      >
        {navTabs.map(({ id, labelBn, labelEn, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              audioEngine.playClick();
              audioEngine.stopSpeech();
              setTab(id);
            }}
            className={`flex min-h-[46px] flex-1 flex-col items-center justify-center gap-0.5 rounded px-1 text-[10px] font-medium transition cursor-pointer ${
              tab === id ? 'text-[#d4ae66]' : 'text-[#9b9588]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="truncate">{language === 'bn' ? labelBn : labelEn}</span>
          </button>
        ))}
      </nav>

      {/* Case Solved Modal */}
      {showSolvedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#b59352]/50 bg-[#14161c] p-6 shadow-2xl">
            <p className="font-mono text-xs text-[#b59352]">
              CASE {String(caseData.number).padStart(3, '0')} · SOLVED
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#f4efe4]">
              {language === 'bn' ? 'সত্য উদঘাটিত হয়েছে!' : 'Case Closed!'}
            </h2>

            <div className="mt-3 flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i < (solvedResult?.stars ?? progress.bestRating)
                      ? 'fill-[#b59352] text-[#b59352]'
                      : 'text-white/20'
                  }`}
                />
              ))}
              <span className="ml-2 font-mono text-xs text-[#d4ae66] tabular-nums">
                +{solvedResult?.earned ?? progress.pointsEarned} পয়েন্ট
              </span>
            </div>

            <div className="mt-4 rounded-lg bg-[#0d0e11] p-4 text-sm leading-relaxed text-[#dfd9cc]">
              <p className="mb-1 text-xs font-medium text-[#b59352]">
                {language === 'bn' ? 'চূড়ান্ত তদন্ত রিপোর্ট' : 'Final Investigation Report'}
              </p>
              {caseData.finalReportBn}
            </div>

            <p className="mt-3 text-xs text-[#a59f93]">
              <strong className="text-[#ece8df]">বিভ্রান্তিকর সূত্র:</strong> {caseData.redHerringBn}
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                onClick={() => {
                  setShowSolvedModal(false);
                  onNextCase();
                }}
                className="flex-1 min-h-[46px] rounded-md bg-[#b59352] px-5 py-2.5 text-sm font-semibold text-[#0d0e11] transition hover:bg-[#cba764] cursor-pointer"
              >
                {language === 'bn' ? 'পরবর্তী কেস শুরু করুন' : 'Next Case'}
              </button>
              <button
                onClick={() => {
                  setShowSolvedModal(false);
                  onBack();
                }}
                className="min-h-[46px] rounded-md border border-white/15 px-5 py-2.5 text-sm text-[#ece8df] transition hover:border-white/30 cursor-pointer"
              >
                {language === 'bn' ? 'কেস ফাইলে ফিরুন' : 'Back to Files'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
