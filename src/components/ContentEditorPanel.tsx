import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  Download,
  Image as ImageIcon,
  Library,
  RotateCcw,
  Type,
  Upload,
  Volume2,
} from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { useOverrides } from '../contexts/OverridesContext';
import { buildEpisodeScenes } from '../data/episodeBuilder';
import { DETECTIVE_PROFILE, toBengaliDigits } from '../data/meta';
import type { DetectiveCase, LanguageMode } from '../types/game';
import type {
  BrandOverrides,
  CaseOverride,
  DialogueOverride,
  EvidenceOverride,
  SavedImageAsset,
  SavedVoiceAsset,
  SceneTextOverride,
  SuspectOverride,
} from '../types/overrides';
import { audioEngine } from '../utils/audio';
import { createMediaId, sanitizeOverrides } from '../utils/overrides';
import { MediaLibraryPanel } from './MediaLibraryPanel';
import { ImagePickerControl, VoiceClipControl, useVoiceRecorder } from './MediaQuickControls';

interface ContentEditorPanelProps {
  language: LanguageMode;
  baseCase: DetectiveCase;
}

type EditorSection = 'media' | 'brand' | 'backdrops' | 'case' | 'voice';
type CaseSubSection = 'info' | 'evidence' | 'suspects' | 'scenes';

const BACKDROP_META = [
  { key: 'heroKolkataNoir', labelBn: 'টাইটেল স্ক্রিন — উত্তর কলকাতার রাত' },
  { key: 'sceneHowrah', labelBn: 'দৃশ্য — হাওড়া স্টেশন ও ট্রেন' },
  { key: 'sceneStudy', labelBn: 'দৃশ্য — জমিদার বাড়ির স্টাডি রুম' },
  { key: 'sceneGhat', labelBn: 'দৃশ্য — হুগলি ঘাট' },
] as const;

export function ContentEditorPanel({ language, baseCase }: ContentEditorPanelProps) {
  const { overrides, updateOverrides, replaceAllOverrides, resetAllOverrides, getBrand } =
    useOverrides();
  const [section, setSection] = useState<EditorSection>('media');
  const [caseSub, setCaseSub] = useState<CaseSubSection>('info');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmResetCase, setConfirmResetCase] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const importRef = useRef<HTMLInputElement | null>(null);

  const brand = getBrand();
  const caseOverride = overrides.cases[baseCase.id] ?? {};
  const defaultScenes = useMemo(() => buildEpisodeScenes(baseCase), [baseCase]);

  const showStatus = useCallback((msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
  }, []);

  const showError = useCallback((msg: string) => {
    setStatusMsg(null);
    setErrorMsg(msg);
  }, []);

  const { recordingKey, elapsedSec, startRecording, stopRecording } = useVoiceRecorder(
    showError,
    showStatus
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    const synth = window.speechSynthesis;
    if ('onvoiceschanged' in synth) {
      synth.addEventListener('voiceschanged', loadVoices);
      return () => synth.removeEventListener('voiceschanged', loadVoices);
    }
  }, []);

  const setBrandField = <K extends keyof BrandOverrides>(key: K, value: BrandOverrides[K]) => {
    updateOverrides((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        [key]: value,
      },
    }));
  };

  const setBackdrop = (key: string, dataUrl: string | undefined) => {
    updateOverrides((prev) => {
      const next = { ...prev.backdrops };
      if (dataUrl) next[key] = dataUrl;
      else delete next[key];
      return { ...prev, backdrops: next };
    });
  };

  const patchCase = (patch: Partial<CaseOverride>) => {
    updateOverrides((prev) => ({
      ...prev,
      cases: {
        ...prev.cases,
        [baseCase.id]: {
          ...prev.cases[baseCase.id],
          ...patch,
        },
      },
    }));
  };

  const patchEvidence = (evId: string, patch: Partial<EvidenceOverride>) => {
    updateOverrides((prev) => {
      const co = prev.cases[baseCase.id] ?? {};
      return {
        ...prev,
        cases: {
          ...prev.cases,
          [baseCase.id]: {
            ...co,
            evidence: {
              ...co.evidence,
              [evId]: {
                ...co.evidence?.[evId],
                ...patch,
              },
            },
          },
        },
      };
    });
  };

  const patchSuspect = (suspectId: string, patch: Partial<SuspectOverride>) => {
    updateOverrides((prev) => {
      const co = prev.cases[baseCase.id] ?? {};
      return {
        ...prev,
        cases: {
          ...prev.cases,
          [baseCase.id]: {
            ...co,
            suspects: {
              ...co.suspects,
              [suspectId]: {
                ...co.suspects?.[suspectId],
                ...patch,
              },
            },
          },
        },
      };
    });
  };

  const patchDialogue = (suspectId: string, dialogueId: string, patch: Partial<DialogueOverride>) => {
    updateOverrides((prev) => {
      const co = prev.cases[baseCase.id] ?? {};
      const so = co.suspects?.[suspectId] ?? {};
      return {
        ...prev,
        cases: {
          ...prev.cases,
          [baseCase.id]: {
            ...co,
            suspects: {
              ...co.suspects,
              [suspectId]: {
                ...so,
                dialogues: {
                  ...so.dialogues,
                  [dialogueId]: {
                    ...so.dialogues?.[dialogueId],
                    ...patch,
                  },
                },
              },
            },
          },
        },
      };
    });
  };

  const patchScene = (sceneCode: string, patch: Partial<SceneTextOverride>) => {
    updateOverrides((prev) => {
      const co = prev.cases[baseCase.id] ?? {};
      return {
        ...prev,
        cases: {
          ...prev.cases,
          [baseCase.id]: {
            ...co,
            episodeScenes: {
              ...co.episodeScenes,
              [sceneCode]: {
                ...co.episodeScenes?.[sceneCode],
                ...patch,
              },
            },
          },
        },
      };
    });
  };

  const addImagesToLibrary = (items: SavedImageAsset[]) => {
    updateOverrides((prev) => ({
      ...prev,
      customImages: [...items, ...prev.customImages],
    }));
  };

  const addSingleImageToLibrary = (label: string, dataUrl: string) => {
    addImagesToLibrary([
      {
        id: createMediaId('img'),
        label,
        dataUrl,
        createdAt: Date.now(),
      },
    ]);
  };

  const addVoiceToLibrary = (item: SavedVoiceAsset) => {
    updateOverrides((prev) => ({
      ...prev,
      customVoices: [item, ...prev.customVoices],
    }));
  };

  const addSingleVoiceToLibrary = (
    label: string,
    dataUrl: string,
    source: 'recorded' | 'uploaded',
    durationSec?: number
  ) => {
    addVoiceToLibrary({
      id: createMediaId('vox'),
      label,
      dataUrl,
      source,
      durationSec,
      createdAt: Date.now(),
    });
  };

  const handleAssignImage = (target: string, dataUrl: string, descBn: string) => {
    if (target === 'detective') {
      setBrandField('detectivePortraitUrl', dataUrl);
    } else if (target === 'caseBackdrop') {
      patchCase({ backdropUrl: dataUrl });
    } else if (target.startsWith('backdrop:')) {
      setBackdrop(target.slice('backdrop:'.length), dataUrl);
    } else if (target.startsWith('suspect:')) {
      patchSuspect(target.slice('suspect:'.length), { portraitUrl: dataUrl });
    }
    showStatus(`ছবিটি “${descBn}”-এ সেট হয়েছে।`);
  };

  const handleAssignVoice = (target: string, dataUrl: string, descBn: string) => {
    if (target === 'intro') {
      patchCase({ introVoiceClipUrl: dataUrl });
    } else if (target.startsWith('scene:')) {
      patchScene(target.slice('scene:'.length), { voiceClipUrl: dataUrl });
    } else if (target.startsWith('dialogue:')) {
      const parts = target.split(':');
      if (parts.length === 3) {
        patchDialogue(parts[1], parts[2], { voiceClipUrl: dataUrl });
      }
    }
    showStatus(`ভয়েসটি “${descBn}”-এ সেট হয়েছে।`);
  };

  const handleExportJson = () => {
    const json = JSON.stringify(overrides, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `antorale-custom-pack-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showStatus('কাস্টমাইজেশন ব্যাকআপ JSON ফাইল হিসেবে ডাউনলোড হয়েছে।');
  };

  const handleImportJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const clean = sanitizeOverrides(parsed);
      replaceAllOverrides(clean);
      showStatus('ব্যাকআপ JSON ফাইল সফলভাবে ইমপোর্ট হয়েছে।');
    } catch {
      showError('অবৈধ JSON ফাইল—সঠিক অন্তরালে ব্যাকআপ ফাইল নির্বাচন করুন।');
    }
  };

  const handleResetCase = () => {
    updateOverrides((prev) => {
      const nextCases = { ...prev.cases };
      delete nextCases[baseCase.id];
      return { ...prev, cases: nextCases };
    });
    setConfirmResetCase(false);
    showStatus(`CASE ${String(baseCase.number).padStart(3, '0')}-এর সব পরিবর্তন রিসেট হয়েছে।`);
  };

  const handleResetAll = async () => {
    await resetAllOverrides();
    setConfirmResetAll(false);
    showStatus('সব লেখা, ছবি, লাইব্রেরি ও ভয়েস ডিফল্ট অবস্থায় ফিরিয়ে আনা হয়েছে।');
  };

  const inputClass =
    'mt-1 w-full rounded-md border border-white/15 bg-[#0d0e11] px-3 py-2 text-sm text-[#ece8df] placeholder-[#736e65] focus:border-[#b59352] focus:outline-none';
  const labelClass = 'block text-xs font-medium text-[#b59352]';

  const mediaCount = overrides.customImages.length + overrides.customVoices.length;

  return (
    <div className="space-y-5">
      {/* Intro & Live Auto-Save Note */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b59352]/25 bg-[#161410] p-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#f4efe4]">
            {language === 'bn' ? 'স্টুডিও কন্টেন্ট এডিটর' : 'Studio Content Editor'}
          </h2>
          <p className="mt-0.5 text-xs text-[#bdb7ab]">
            গ্যালারি থেকে ছবি ও ভয়েস রেকর্ডার থেকে সরাসরি কণ্ঠ যোগ করুন—সব পরিবর্তন অফলাইন IndexedDB-তে স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়।
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#e5cfa0]">
          <Check className="h-4 w-4 text-[#b59352]" />
          <span>স্বয়ংক্রিয় সংরক্ষণ চালু</span>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {statusMsg && (
        <div className="rounded-md border border-[#b59352]/50 bg-[#1e1a12] px-4 py-2.5 text-xs text-[#f2dfb5]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-md border border-[#b83232]/50 bg-[#2a1516] px-4 py-2.5 text-xs text-[#f7d0d0]">
          {errorMsg}
        </div>
      )}

      {/* Editor Section Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#14161c] p-1 sm:grid-cols-5">
        {(
          [
            [
              'media',
              mediaCount > 0 ? `গ্যালারি ও ভয়েস (${toBengaliDigits(mediaCount)})` : 'গ্যালারি ও ভয়েস',
              Library,
            ],
            ['brand', 'ব্র্যান্ড ও গোয়েন্দা', Type],
            ['backdrops', 'ব্যাকড্রপ ছবি', ImageIcon],
            ['case', `কেস ${toBengaliDigits(baseCase.number)} এডিট`, Upload],
            ['voice', 'ভয়েস ও ব্যাকআপ', AudioLines],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition cursor-pointer ${
              section === id ? 'bg-[#b59352] text-[#0d0e11]' : 'text-[#b5b0a5] hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* SECTION 0: Media Library (Add multiple images from Gallery/Camera + voices from Recorder/Files) */}
      {section === 'media' && (
        <MediaLibraryPanel
          baseCase={baseCase}
          savedImages={overrides.customImages}
          savedVoices={overrides.customVoices}
          recordingKey={recordingKey}
          elapsedSec={elapsedSec}
          onStartRecord={startRecording}
          onStopRecord={stopRecording}
          onAddImages={addImagesToLibrary}
          onRenameImage={(id, label) =>
            updateOverrides((prev) => ({
              ...prev,
              customImages: prev.customImages.map((img) =>
                img.id === id ? { ...img, label } : img
              ),
            }))
          }
          onDeleteImage={(id) =>
            updateOverrides((prev) => ({
              ...prev,
              customImages: prev.customImages.filter((img) => img.id !== id),
            }))
          }
          onAssignImage={handleAssignImage}
          onAddVoice={addVoiceToLibrary}
          onRenameVoice={(id, label) =>
            updateOverrides((prev) => ({
              ...prev,
              customVoices: prev.customVoices.map((v) =>
                v.id === id ? { ...v, label } : v
              ),
            }))
          }
          onDeleteVoice={(id) =>
            updateOverrides((prev) => ({
              ...prev,
              customVoices: prev.customVoices.filter((v) => v.id !== id),
            }))
          }
          onAssignVoice={handleAssignVoice}
          onStatus={showStatus}
          onError={showError}
        />
      )}

      {/* SECTION 1: Brand & Detective Identity */}
      {section === 'brand' && (
        <div className="grid grid-cols-1 gap-5 rounded-xl border border-white/10 bg-[#14161c] p-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                গেমের নাম (বাংলা)
                <input
                  type="text"
                  value={overrides.brand.gameTitleBn ?? ''}
                  placeholder="অন্তরালে"
                  onChange={(e) => setBrandField('gameTitleBn', e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                সাবটাইটেল (ইংরেজি)
                <input
                  type="text"
                  value={overrides.brand.subtitleEn ?? ''}
                  placeholder="THE BENGALI DETECTIVE FILES"
                  onChange={(e) => setBrandField('subtitleEn', e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            <label className={labelClass}>
              ট্যাগলাইন (বাংলা)
              <input
                type="text"
                value={overrides.brand.taglineBn ?? ''}
                placeholder="“প্রতিটি অপরাধের পেছনে লুকিয়ে থাকে একটি সত্য।”"
                onChange={(e) => setBrandField('taglineBn', e.target.value)}
                className={inputClass}
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                গোয়েন্দার নাম (বাংলা)
                <input
                  type="text"
                  value={overrides.brand.detectiveNameBn ?? ''}
                  placeholder={DETECTIVE_PROFILE.nameBn}
                  onChange={(e) => setBrandField('detectiveNameBn', e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                গোয়েন্দার নাম (ইংরেজি)
                <input
                  type="text"
                  value={overrides.brand.detectiveNameEn ?? ''}
                  placeholder={DETECTIVE_PROFILE.nameEn}
                  onChange={(e) => setBrandField('detectiveNameEn', e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                পেশা / পদবি
                <input
                  type="text"
                  value={overrides.brand.detectiveProfessionBn ?? ''}
                  placeholder={DETECTIVE_PROFILE.professionBn}
                  onChange={(e) => setBrandField('detectiveProfessionBn', e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                শহর / এলাকা
                <input
                  type="text"
                  value={overrides.brand.detectiveLocationBn ?? ''}
                  placeholder={DETECTIVE_PROFILE.locationBn}
                  onChange={(e) => setBrandField('detectiveLocationBn', e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            <label className={labelClass}>
              গোয়েন্দার পরিচিতি (Bio)
              <textarea
                rows={4}
                value={overrides.brand.detectiveBioBn ?? ''}
                placeholder={DETECTIVE_PROFILE.bioBn}
                onChange={(e) => setBrandField('detectiveBioBn', e.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <div className="space-y-3 lg:col-span-4">
            <p className="text-xs font-medium text-[#b59352]">গোয়েন্দার পোর্ট্রেট ছবি</p>
            <div
              className="flex h-72 items-end justify-center overflow-hidden rounded-lg border border-white/10"
              style={{
                background:
                  'radial-gradient(circle at 50% 24%, rgba(181,147,82,0.25) 0%, rgba(22,25,33,0.95) 60%, #090a0d 100%)',
              }}
            >
              <img
                src={brand.detectivePortraitUrl}
                alt={brand.detectiveNameBn}
                className="h-[95%] w-auto max-w-none object-contain object-bottom"
              />
            </div>

            <ImagePickerControl
              labelBn="গোয়েন্দার পোর্ট্রেট"
              currentUrl={overrides.brand.detectivePortraitUrl}
              savedImages={overrides.customImages}
              cameraFacing="user"
              onSelect={(url) => setBrandField('detectivePortraitUrl', url)}
              onReset={() => {
                setBrandField('detectivePortraitUrl', undefined);
                showStatus('গোয়েন্দার ছবি ডিফল্ট সংকেত ঘোড়াইয়ে ফিরে গেছে।');
              }}
              onAddToLibrary={addSingleImageToLibrary}
              onError={showError}
              onStatus={showStatus}
            />
          </div>
        </div>
      )}

      {/* SECTION 2: Global Backdrops */}
      {section === 'backdrops' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {BACKDROP_META.map(({ key, labelBn }) => {
            const custom = overrides.backdrops[key];
            const src = custom || ASSETS[key];
            return (
              <div key={key} className="overflow-hidden rounded-xl border border-white/10 bg-[#14161c]">
                <div className="relative aspect-[16/9] bg-[#0a0b0e]">
                  <img src={src} alt={labelBn} className="h-full w-full object-cover" />
                  {custom && (
                    <span className="absolute top-2 right-2 rounded bg-[#b59352] px-2 py-0.5 text-[10px] font-semibold text-[#0d0e11]">
                      কাস্টম
                    </span>
                  )}
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-sm font-medium text-[#f4efe4]">{labelBn}</p>
                  <ImagePickerControl
                    labelBn={labelBn}
                    currentUrl={custom}
                    savedImages={overrides.customImages}
                    cameraFacing="environment"
                    onSelect={(url) => setBackdrop(key, url)}
                    onReset={() => {
                      setBackdrop(key, undefined);
                      showStatus(`${labelBn} — ডিফল্ট ব্যাকড্রপ চালু হয়েছে।`);
                    }}
                    onAddToLibrary={addSingleImageToLibrary}
                    onError={showError}
                    onStatus={showStatus}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SECTION 3: Active Case Content Editor */}
      {section === 'case' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#14161c] p-4">
            <div>
              <p className="font-mono text-[11px] text-[#b59352]">
                CASE {String(baseCase.number).padStart(3, '0')} · {baseCase.locationBn}
              </p>
              <h3 className="font-display text-lg font-semibold text-[#f4efe4]">
                {caseOverride.titleBn?.trim() || baseCase.titleBn}
              </h3>
              <p className="text-xs text-[#9b9588]">
                অন্য কেস এডিট করতে উপরের “পর্বের কেস নির্বাচন করুন” ড্রপডাউন থেকে কেস বদলান।
              </p>
            </div>

            {!confirmResetCase ? (
              <button
                type="button"
                onClick={() => setConfirmResetCase(true)}
                className="flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#b83232]/40 px-3 text-xs text-[#f2c9c9] hover:bg-[#2a1516] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>এই কেস রিসেট করুন</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetCase}
                  className="min-h-[36px] rounded bg-[#9e2a2b] px-3 text-xs font-semibold text-white cursor-pointer"
                >
                  নিশ্চিত
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetCase(false)}
                  className="min-h-[36px] rounded border border-white/15 px-3 text-xs text-[#ccc6ba] cursor-pointer"
                >
                  বাতিল
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-lg bg-[#14161c] p-1">
            {(
              [
                ['info', 'মূল তথ্য ও ইন্ট্রো ভয়েস'],
                ['evidence', `প্রমাণ (${toBengaliDigits(baseCase.evidence.length)})`],
                ['suspects', `চরিত্র ও সংলাপ (${toBengaliDigits(baseCase.suspects.length)})`],
                ['scenes', '১০-সিন স্ক্রিপ্ট ও ভয়েস'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCaseSub(id)}
                className={`min-h-[38px] flex-1 rounded-md px-3 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                  caseSub === id
                    ? 'border border-[#b59352]/40 bg-[#262118] text-[#f2dfb5]'
                    : 'text-[#a8a296] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Sub-tab A: Case Details & Backdrop & Intro Voice */}
          {caseSub === 'info' && (
            <div className="space-y-4 rounded-xl border border-white/10 bg-[#14161c] p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  কেসের শিরোনাম (বাংলা)
                  <input
                    type="text"
                    value={caseOverride.titleBn ?? ''}
                    placeholder={baseCase.titleBn}
                    onChange={(e) => patchCase({ titleBn: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  ঘটনাস্থল
                  <input
                    type="text"
                    value={caseOverride.locationBn ?? ''}
                    placeholder={baseCase.locationBn}
                    onChange={(e) => patchCase({ locationBn: e.target.value })}
                    className={inputClass}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  তারিখ ও সময়
                  <input
                    type="text"
                    value={caseOverride.dateBn ?? ''}
                    placeholder={baseCase.dateBn}
                    onChange={(e) => patchCase({ dateBn: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  ভিকটিম পরিচিতি
                  <input
                    type="text"
                    value={caseOverride.victimProfileBn ?? ''}
                    placeholder={baseCase.victimProfileBn}
                    onChange={(e) => patchCase({ victimProfileBn: e.target.value })}
                    className={inputClass}
                  />
                </label>
              </div>

              <label className={labelClass}>
                কেস সারাংশ
                <textarea
                  rows={2}
                  value={caseOverride.summaryBn ?? ''}
                  placeholder={baseCase.summaryBn}
                  onChange={(e) => patchCase({ summaryBn: e.target.value })}
                  className={inputClass}
                />
              </label>

              <div>
                <label className={labelClass}>
                  ইন্ট্রো ন্যারেশন (ঘটনাস্থল বর্ণনা)
                  <textarea
                    rows={3}
                    value={caseOverride.introNarrationBn ?? ''}
                    placeholder={baseCase.introNarrationBn}
                    onChange={(e) => patchCase({ introNarrationBn: e.target.value })}
                    className={inputClass}
                  />
                </label>
                <VoiceClipControl
                  id={`intro-${baseCase.id}`}
                  labelBn="ইন্ট্রো ভয়েস ক্লিপ"
                  clipUrl={caseOverride.introVoiceClipUrl}
                  fallbackText={caseOverride.introNarrationBn?.trim() || baseCase.introNarrationBn}
                  recordingKey={recordingKey}
                  elapsedSec={elapsedSec}
                  savedVoices={overrides.customVoices}
                  onStartRecord={startRecording}
                  onStopRecord={stopRecording}
                  onSaveClip={(url) => patchCase({ introVoiceClipUrl: url })}
                  onAddToLibrary={addSingleVoiceToLibrary}
                  onError={showError}
                  onStatus={showStatus}
                />
              </div>

              <label className={labelClass}>
                চূড়ান্ত তদন্ত রিপোর্ট (সমাধানের পর)
                <textarea
                  rows={3}
                  value={caseOverride.finalReportBn ?? ''}
                  placeholder={baseCase.finalReportBn}
                  onChange={(e) => patchCase({ finalReportBn: e.target.value })}
                  className={inputClass}
                />
              </label>

              <div className="space-y-3 rounded-lg border border-white/10 bg-[#0d0e11] p-4">
                <p className="text-xs font-medium text-[#b59352]">কেসের নিজস্ব ব্যাকড্রপ ছবি</p>
                <img
                  src={
                    caseOverride.backdropUrl ||
                    overrides.backdrops[baseCase.backdrop] ||
                    ASSETS[baseCase.backdrop]
                  }
                  alt={baseCase.locationBn}
                  className="h-28 w-52 rounded-md border border-white/10 object-cover"
                />
                <ImagePickerControl
                  labelBn={`কেস ${toBengaliDigits(baseCase.number)} ব্যাকড্রপ`}
                  currentUrl={caseOverride.backdropUrl}
                  savedImages={overrides.customImages}
                  cameraFacing="environment"
                  onSelect={(url) => patchCase({ backdropUrl: url })}
                  onReset={() => patchCase({ backdropUrl: undefined })}
                  onAddToLibrary={addSingleImageToLibrary}
                  onError={showError}
                  onStatus={showStatus}
                />
              </div>
            </div>
          )}

          {/* Sub-tab B: Clues Editor */}
          {caseSub === 'evidence' && (
            <div className="space-y-3">
              {baseCase.evidence.map((ev) => {
                const evo = caseOverride.evidence?.[ev.id] ?? {};
                return (
                  <div key={ev.id} className="space-y-3 rounded-xl border border-white/10 bg-[#14161c] p-4">
                    <p className="font-mono text-[11px] text-[#b59352]">
                      {ev.id} · {ev.categoryBn}
                    </p>
                    <label className={labelClass}>
                      প্রমাণের নাম
                      <input
                        type="text"
                        value={evo.nameBn ?? ''}
                        placeholder={ev.nameBn}
                        onChange={(e) => patchEvidence(ev.id, { nameBn: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                    <label className={labelClass}>
                      বিবরণ
                      <textarea
                        rows={2}
                        value={evo.descriptionBn ?? ''}
                        placeholder={ev.descriptionBn}
                        onChange={(e) => patchEvidence(ev.id, { descriptionBn: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                    <label className={labelClass}>
                      ফরেনসিক নোট
                      <textarea
                        rows={2}
                        value={evo.forensicNoteBn ?? ''}
                        placeholder={ev.forensicNoteBn}
                        onChange={(e) => patchEvidence(ev.id, { forensicNoteBn: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-tab C: Suspects, Portraits & Dialogues */}
          {caseSub === 'suspects' && (
            <div className="space-y-4">
              {baseCase.suspects.map((s) => {
                const so = caseOverride.suspects?.[s.id] ?? {};
                return (
                  <div key={s.id} className="space-y-4 rounded-xl border border-white/10 bg-[#14161c] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {so.portraitUrl && (
                          <img
                            src={so.portraitUrl}
                            alt={s.nameBn}
                            className="h-12 w-12 rounded border border-[#b59352]/40 object-cover object-top"
                          />
                        )}
                        <div>
                          <p className="font-mono text-[11px] text-[#b59352]">
                            {s.id} · {s.gender === 'M' ? 'পুরুষ' : 'নারী'}
                          </p>
                          <h4 className="font-display text-base font-semibold text-[#f4efe4]">
                            {so.nameBn?.trim() || s.nameBn}
                          </h4>
                        </div>
                      </div>
                      <div className="w-full sm:w-auto">
                        <ImagePickerControl
                          labelBn={`${s.nameBn} পোর্ট্রেট`}
                          currentUrl={so.portraitUrl}
                          savedImages={overrides.customImages}
                          cameraFacing="user"
                          compact
                          onSelect={(url) => patchSuspect(s.id, { portraitUrl: url })}
                          onReset={() => patchSuspect(s.id, { portraitUrl: undefined })}
                          onAddToLibrary={addSingleImageToLibrary}
                          onError={showError}
                          onStatus={showStatus}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className={labelClass}>
                        নাম
                        <input
                          type="text"
                          value={so.nameBn ?? ''}
                          placeholder={s.nameBn}
                          onChange={(e) => patchSuspect(s.id, { nameBn: e.target.value })}
                          className={inputClass}
                        />
                      </label>
                      <label className={labelClass}>
                        ভূমিকা / পরিচয়
                        <input
                          type="text"
                          value={so.roleBn ?? ''}
                          placeholder={s.roleBn}
                          onChange={(e) => patchSuspect(s.id, { roleBn: e.target.value })}
                          className={inputClass}
                        />
                      </label>
                    </div>

                    <label className={labelClass}>
                      সংক্ষিপ্ত জীবনী
                      <input
                        type="text"
                        value={so.bioBn ?? ''}
                        placeholder={s.bioBn}
                        onChange={(e) => patchSuspect(s.id, { bioBn: e.target.value })}
                        className={inputClass}
                      />
                    </label>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className={labelClass}>
                        অ্যালিবাই
                        <textarea
                          rows={2}
                          value={so.alibiBn ?? ''}
                          placeholder={s.alibiBn}
                          onChange={(e) => patchSuspect(s.id, { alibiBn: e.target.value })}
                          className={inputClass}
                        />
                      </label>
                      <label className={labelClass}>
                        প্রাথমিক জবানবন্দি
                        <textarea
                          rows={2}
                          value={so.statementSummaryBn ?? ''}
                          placeholder={s.statementSummaryBn}
                          onChange={(e) => patchSuspect(s.id, { statementSummaryBn: e.target.value })}
                          className={inputClass}
                        />
                      </label>
                    </div>

                    {/* Dialogues & Voice Clips */}
                    <div className="space-y-3 border-t border-white/10 pt-3">
                      <p className="text-xs font-medium text-[#e5cfa0]">প্রশ্নোত্তর ও ভয়েস ক্লিপ</p>
                      {s.dialogues.map((d) => {
                        const dlo = so.dialogues?.[d.id] ?? {};
                        return (
                          <div key={d.id} className="space-y-2 rounded-lg border border-white/10 bg-[#101217] p-3">
                            <label className={labelClass}>
                              প্রশ্ন
                              <input
                                type="text"
                                value={dlo.questionBn ?? ''}
                                placeholder={d.questionBn}
                                onChange={(e) => patchDialogue(s.id, d.id, { questionBn: e.target.value })}
                                className={inputClass}
                              />
                            </label>
                            <label className={labelClass}>
                              সন্দেহভাজনের উত্তর
                              <textarea
                                rows={2}
                                value={dlo.replyBn ?? ''}
                                placeholder={d.replyBn}
                                onChange={(e) => patchDialogue(s.id, d.id, { replyBn: e.target.value })}
                                className={inputClass}
                              />
                            </label>
                            {d.contradictionReplyBn && (
                              <label className={labelClass}>
                                অসঙ্গতি ধরা পড়লে উত্তর
                                <textarea
                                  rows={2}
                                  value={dlo.contradictionReplyBn ?? ''}
                                  placeholder={d.contradictionReplyBn}
                                  onChange={(e) =>
                                    patchDialogue(s.id, d.id, { contradictionReplyBn: e.target.value })
                                  }
                                  className={inputClass}
                                />
                              </label>
                            )}
                            <VoiceClipControl
                              id={`dlg-${baseCase.id}-${s.id}-${d.id}`}
                              labelBn={`${s.nameBn} সংলাপ ভয়েস`}
                              clipUrl={dlo.voiceClipUrl}
                              fallbackText={dlo.replyBn?.trim() || d.replyBn}
                              recordingKey={recordingKey}
                              elapsedSec={elapsedSec}
                              savedVoices={overrides.customVoices}
                              onStartRecord={startRecording}
                              onStopRecord={stopRecording}
                              onSaveClip={(url) => patchDialogue(s.id, d.id, { voiceClipUrl: url })}
                              onAddToLibrary={addSingleVoiceToLibrary}
                              onError={showError}
                              onStatus={showStatus}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-tab D: 10-Scene Creator Mode Script & Voice */}
          {caseSub === 'scenes' && (
            <div className="space-y-3">
              {defaultScenes.map((sc) => {
                const sco = caseOverride.episodeScenes?.[sc.code] ?? {};
                return (
                  <div key={sc.code} className="space-y-2 rounded-xl border border-white/10 bg-[#14161c] p-4">
                    <p className="font-mono text-[11px] text-[#b59352]">
                      {sc.code} · {sc.subtitleTagBn}
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className={labelClass}>
                        দৃশ্যের শিরোনাম
                        <input
                          type="text"
                          value={sco.titleBn ?? ''}
                          placeholder={sc.titleBn}
                          onChange={(e) => patchScene(sc.code, { titleBn: e.target.value })}
                          className={inputClass}
                        />
                      </label>
                      <label className={labelClass}>
                        বক্তা / স্পিকার
                        <input
                          type="text"
                          value={sco.speakerBn ?? ''}
                          placeholder={sc.speakerBn}
                          onChange={(e) => patchScene(sc.code, { speakerBn: e.target.value })}
                          className={inputClass}
                        />
                      </label>
                    </div>
                    <label className={labelClass}>
                      ন্যারেশন / সাবটাইটেল টেক্সট
                      <textarea
                        rows={2}
                        value={sco.narrationBn ?? ''}
                        placeholder={sc.narrationBn}
                        onChange={(e) => patchScene(sc.code, { narrationBn: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                    <VoiceClipControl
                      id={`scene-${baseCase.id}-${sc.code}`}
                      labelBn={`${sc.code} ভয়েস ক্লিপ`}
                      clipUrl={sco.voiceClipUrl}
                      fallbackText={sco.narrationBn?.trim() || sc.narrationBn}
                      recordingKey={recordingKey}
                      elapsedSec={elapsedSec}
                      savedVoices={overrides.customVoices}
                      onStartRecord={startRecording}
                      onStopRecord={stopRecording}
                      onSaveClip={(url) => patchScene(sc.code, { voiceClipUrl: url })}
                      onAddToLibrary={addSingleVoiceToLibrary}
                      onError={showError}
                      onStatus={showStatus}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: Voice Tuning & Backup / Reset */}
      {section === 'voice' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#14161c] p-5">
            <h3 className="font-display text-base font-semibold text-[#f4efe4]">
              বাংলা TTS কণ্ঠস্বর ও টিউনিং
            </h3>
            <p className="text-xs text-[#9b9588]">
              কোনো দৃশ্যে বা সংলাপে কাস্টম অডিও না থাকলে এই কণ্ঠস্বর স্বয়ংক্রিয়ভাবে ব্যবহৃত হবে।
            </p>

            <label className={labelClass}>
              ডিভাইসে থাকা ভয়েস নির্বাচন করুন
              <select
                value={overrides.voice.voiceURI}
                onChange={(e) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    voice: { ...prev.voice, voiceURI: e.target.value },
                  }))
                }
                className={inputClass}
              >
                <option value="">স্বয়ংক্রিয় (বাংলা অগ্রাধিকার)</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
            {voices.length === 0 && (
              <p className="text-[11px] text-[#d08a4e]">
                এই ব্রাউজারে এখনো কোনো TTS ভয়েস তালিকা পাওয়া যায়নি। চাইলে “গ্যালারি ও ভয়েস” ট্যাব থেকে নিজস্ব কণ্ঠ রেকর্ড বা আপলোড করুন।
              </p>
            )}

            <div>
              <div className="flex justify-between text-xs text-[#cfc8ba]">
                <span>কথার গতি (Rate)</span>
                <span className="font-mono tabular-nums">{overrides.voice.rate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.8}
                step={0.02}
                value={overrides.voice.rate}
                onChange={(e) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    voice: { ...prev.voice, rate: Number(e.target.value) },
                  }))
                }
                className="mt-1.5 w-full accent-[#b59352]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#cfc8ba]">
                <span>কণ্ঠের পিচ (Pitch)</span>
                <span className="font-mono tabular-nums">{overrides.voice.pitch.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.6}
                step={0.02}
                value={overrides.voice.pitch}
                onChange={(e) =>
                  updateOverrides((prev) => ({
                    ...prev,
                    voice: { ...prev.voice, pitch: Number(e.target.value) },
                  }))
                }
                className="mt-1.5 w-full accent-[#b59352]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.updateVoiceTuning(overrides.voice);
                audioEngine.speakBengali(
                  `নমস্কার, আমি ${brand.detectiveNameBn}। প্রতিটি অপরাধের পেছনে লুকিয়ে থাকে একটি সত্য।`
                );
              }}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#b59352] text-xs font-semibold text-[#0d0e11] hover:bg-[#cba764] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>কণ্ঠ পরীক্ষা করুন</span>
            </button>
          </div>

          <div className="space-y-4 rounded-xl border border-white/10 bg-[#14161c] p-5">
            <h3 className="font-display text-base font-semibold text-[#f4efe4]">
              ব্যাকআপ, শেয়ার ও রিসেট
            </h3>
            <p className="text-xs text-[#9b9588]">
              আপনার সব এডিট করা লেখা, গ্যালারি ছবি, রেকর্ড করা ভয়েস ক্লিপ এবং লাইব্রেরি একটি JSON ফাইলে সংরক্ষণ করে অন্য ডিভাইসে নিয়ে যেতে পারেন।
            </p>

            <button
              type="button"
              onClick={handleExportJson}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#b59352]/40 bg-[#1f1b13] text-xs font-medium text-[#f2dfb5] hover:bg-[#2a241a] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>সব পরিবর্তন এক্সপোর্ট করুন (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-[#0d0e11] text-xs font-medium text-[#ece8df] hover:border-[#b59352] cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>ব্যাকআপ JSON ইমপোর্ট করুন</span>
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                handleImportJson(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            <div className="border-t border-white/10 pt-4">
              {!confirmResetAll ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(true)}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#b83232]/40 text-xs text-[#f2c9c9] hover:bg-[#2a1516] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>সব কাস্টমাইজেশন রিসেট করুন</span>
                </button>
              ) : (
                <div className="space-y-2 rounded-md border border-[#b83232]/50 bg-[#231214] p-3">
                  <p className="text-xs text-[#f5c7c7]">
                    সব এডিট করা লেখা, ছবি, লাইব্রেরি ও ভয়েস মুছে মূল গেমে ফিরবেন?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="min-h-[38px] flex-1 rounded bg-[#9e2a2b] text-xs font-semibold text-white cursor-pointer"
                    >
                      হ্যাঁ, রিসেট করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetAll(false)}
                      className="min-h-[38px] flex-1 rounded border border-white/15 text-xs text-[#ccc6ba] cursor-pointer"
                    >
                      বাতিল
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
