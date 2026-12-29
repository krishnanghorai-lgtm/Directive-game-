import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clapperboard,
  Copy,
  Film,
  Monitor,
  Pencil,
  Play,
  Smartphone,
  Users,
  Volume2,
} from 'lucide-react';
import { ALL_CASES, getCaseById } from '../data/cases';
import { buildCreatorPack, buildEpisodeScenes, getEpisodeFormat } from '../data/episodeBuilder';
import { toBengaliDigits } from '../data/meta';
import { useOverrides } from '../contexts/OverridesContext';
import { applyEpisodeSceneOverrides } from '../utils/overrides';
import { CharacterAuditPanel } from './CharacterAuditPanel';
import { ContentEditorPanel } from './ContentEditorPanel';
import type {
  AspectLayout,
  AudioSettings,
  CameraFraming,
  DialogueSpeed,
  LanguageMode,
  TransitionStyle,
} from '../types/game';

interface DirectorStudioScreenProps {
  language: LanguageMode;
  audio: AudioSettings;
  initialCaseId: string;
  initialTab?: 'scenes' | 'pack' | 'audio' | 'audit' | 'editor';
  onChangeAudio: (next: AudioSettings) => void;
  onLaunchCreator: (opts: {
    caseId: string;
    sceneIndex: number;
    layout: AspectLayout;
    framing: CameraFraming;
    transition: TransitionStyle;
    speed: DialogueSpeed;
    showSubtitles: boolean;
  }) => void;
  onBack: () => void;
}

export function DirectorStudioScreen({
  language,
  audio,
  initialCaseId,
  initialTab = 'scenes',
  onChangeAudio,
  onLaunchCreator,
  onBack,
}: DirectorStudioScreenProps) {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId || ALL_CASES[0].id);
  const [layout, setLayout] = useState<AspectLayout>('16:9');
  const [framing, setFraming] = useState<CameraFraming>('wide');
  const [transition, setTransition] = useState<TransitionStyle>('noir');
  const [speed, setSpeed] = useState<DialogueSpeed>('normal');
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [studioTab, setStudioTab] = useState<'scenes' | 'pack' | 'audio' | 'audit' | 'editor'>(
    initialTab
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { overrides, getEffectiveCase } = useOverrides();

  const rawCaseData = useMemo(
    () => getCaseById(selectedCaseId) ?? ALL_CASES[0],
    [selectedCaseId]
  );
  const caseData = useMemo(() => getEffectiveCase(rawCaseData), [rawCaseData, getEffectiveCase]);
  const scenes = useMemo(
    () => applyEpisodeSceneOverrides(caseData.id, buildEpisodeScenes(caseData), overrides),
    [caseData, overrides]
  );
  const pack = useMemo(() => buildCreatorPack(caseData), [caseData]);
  const format = useMemo(() => getEpisodeFormat(caseData), [caseData]);

  const copyText = (key: string, text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
  };

  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#ece8df]">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-white/10 bg-[#0d0e11]/95 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-md border border-white/10 text-[#ece8df] hover:border-[#b59352] cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-semibold sm:text-xl">
              {language === 'bn' ? 'ডিরেক্টর স্টুডিও' : 'Director Studio'}
            </h1>
            <p className="text-xs text-[#9b9588]">
              {language === 'bn'
                ? 'ইউটিউব এপিসোড প্ল্যানার, ক্যামেরা কন্ট্রোল ও ক্রিয়েটর প্যাক'
                : 'Episode planner, camera framing & YouTube creator pack'}
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            onLaunchCreator({
              caseId: caseData.id,
              sceneIndex: 0,
              layout,
              framing,
              transition,
              speed,
              showSubtitles,
            })
          }
          className="flex min-h-[42px] items-center gap-2 rounded-md bg-[#b59352] px-4 text-xs font-semibold text-[#0d0e11] hover:bg-[#cba764] whitespace-nowrap cursor-pointer"
        >
          <Play className="h-4 w-4" />
          <span>{language === 'bn' ? 'রেকর্ড মোডে খুলুন' : 'Open Creator Mode'}</span>
        </button>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8">
        {/* Case Selector & Episode Preset Bar */}
        <section className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#14161c] p-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <label className="text-xs font-medium text-[#b59352]">
              {language === 'bn' ? 'পর্বের কেস নির্বাচন করুন (১০০টি কেস)' : 'Select Episode Case'}
            </label>
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="mt-2 min-h-[44px] w-full rounded-md border border-white/15 bg-[#0d0e11] px-3 text-sm text-[#ece8df] focus:border-[#b59352] focus:outline-none"
            >
              {ALL_CASES.map((c) => {
                const eff = getEffectiveCase(c);
                return (
                  <option key={c.id} value={c.id}>
                    CASE {String(c.number).padStart(3, '0')} — {eff.titleBn} ({c.category})
                  </option>
                );
              })}
            </select>
            <p className="mt-2 text-xs text-[#a8a296]">
              {format.labelBn} · আনুমানিক সময়: {format.durationBn} · {caseData.locationBn}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6">
            <div>
              <p className="text-[11px] text-[#9b9588]">লেআউট</p>
              <div className="mt-1 flex gap-1">
                {(['16:9', '9:16'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLayout(l)}
                    className={`flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded border text-xs cursor-pointer ${
                      layout === l ? 'border-[#b59352] bg-[#211d15] text-[#f2dfb5]' : 'border-white/10 text-[#9b9588]'
                    }`}
                  >
                    {l === '16:9' ? <Monitor className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
                    <span>{l}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] text-[#9b9588]">ক্যামেরা</p>
              <select
                value={framing}
                onChange={(e) => setFraming(e.target.value as CameraFraming)}
                className="mt-1 min-h-[38px] w-full rounded border border-white/10 bg-[#0d0e11] px-2 text-xs"
              >
                <option value="wide">ওয়াইড</option>
                <option value="medium">মিডিয়াম</option>
                <option value="closeup">ক্লোজ-আপ</option>
              </select>
            </div>

            <div>
              <p className="text-[11px] text-[#9b9588]">ট্রানজিশন</p>
              <select
                value={transition}
                onChange={(e) => setTransition(e.target.value as TransitionStyle)}
                className="mt-1 min-h-[38px] w-full rounded border border-white/10 bg-[#0d0e11] px-2 text-xs"
              >
                <option value="noir">নয়ার ফেড</option>
                <option value="fade">স্মুথ ফেড</option>
                <option value="cut">কাট</option>
              </select>
            </div>

            <div>
              <p className="text-[11px] text-[#9b9588]">সংলাপ গতি</p>
              <select
                value={speed}
                onChange={(e) => setSpeed(e.target.value as DialogueSpeed)}
                className="mt-1 min-h-[38px] w-full rounded border border-white/10 bg-[#0d0e11] px-2 text-xs"
              >
                <option value="slow">ধীর</option>
                <option value="normal">স্বাভাবিক</option>
                <option value="fast">দ্রুত</option>
              </select>
            </div>
          </div>
        </section>

        {/* Studio Sub-tabs */}
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#14161c] p-1 sm:grid-cols-5">
          {(
            [
              ['scenes', language === 'bn' ? '১০-সিন স্ক্রিপ্ট' : '10-Scene Script', Film],
              ['pack', language === 'bn' ? 'ক্রিয়েটর প্যাক' : 'Creator Pack', Clapperboard],
              ['audio', language === 'bn' ? 'অডিও মিক্সার' : 'Audio Mixer', Volume2],
              ['audit', language === 'bn' ? 'কাস্ট অডিট' : 'Character Audit', Users],
              ['editor', language === 'bn' ? 'এডিটর' : 'Edit Content', Pencil],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setStudioTab(id)}
              className={`flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-md px-3 text-xs font-medium transition sm:text-sm cursor-pointer whitespace-nowrap ${
                studioTab === id ? 'bg-[#b59352] text-[#0d0e11]' : 'text-[#b5b0a5] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: 10-Scene Timeline */}
        {studioTab === 'scenes' && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {scenes.map((sc, idx) => (
              <div
                key={sc.code}
                className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#14161c] p-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#b59352]">
                    <span className="font-mono">
                      {sc.code} · {toBengaliDigits(sc.durationHintSec)} সে.
                    </span>
                    <span>{sc.subtitleTagBn}</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#f4efe4]">
                    {sc.titleBn}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#bdb7ab]">
                    {sc.narrationBn}
                  </p>
                </div>

                <button
                  onClick={() =>
                    onLaunchCreator({
                      caseId: caseData.id,
                      sceneIndex: idx,
                      layout,
                      framing: sc.cameraDefault,
                      transition,
                      speed,
                      showSubtitles,
                    })
                  }
                  className="mt-3 flex min-h-[38px] items-center justify-center gap-1.5 rounded-md border border-[#b59352]/40 bg-[#1b1812] text-xs font-medium text-[#f2dfb5] hover:bg-[#272219] cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>এই দৃশ্য থেকে রেকর্ড করুন</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Separate YouTube Creator Pack (never auto-shown during recording!) */}
        {studioTab === 'pack' && (
          <div className="space-y-4">
            <p className="text-xs text-[#a8a296]">
              এই তথ্যগুলো কেবল ভিডিও প্রস্তুতির জন্য—রেকর্ডিংয়ের সময় এগুলো স্বয়ংক্রিয়ভাবে স্ক্রিনে দেখা যাবে না।
            </p>

            {(
              [
                { key: 'titles', title: 'ইউটিউব ভিডিও শিরোনাম প্রস্তাবনা', content: pack.titleSuggestionsBn.join('\n') },
                { key: 'thumb', title: 'থাম্বনেইল টেক্সট', content: pack.thumbnailTextBn },
                { key: 'intro', title: 'ভিডিও ইন্ট্রো স্ক্রিপ্ট', content: pack.introScriptBn },
                { key: 'desc', title: 'পর্বের বিবরণ (Description)', content: pack.descriptionBn },
                { key: 'tags', title: 'হ্যাশট্যাগ', content: pack.hashtags.join(' ') },
                { key: 'tips', title: 'ন্যারেশন ও সাসপেন্স টিপস', content: pack.narrationTipsBn.map((t, i) => `${toBengaliDigits(i + 1)}. ${t}`).join('\n') },
                { key: 'q', title: 'দর্শকদের প্রশ্নসমূহ', content: pack.audienceQuestionsBn.map((q) => `• ${q}`).join('\n') },
                { key: 'outro', title: 'সমাপ্তি ন্যারেশন ও পরবর্তী পর্বের টিজার', content: `${pack.outroNarrationBn}\n\n${pack.nextEpisodeTeaserBn}` },
              ] as const
            ).map((block) => (
              <div key={block.key} className="rounded-lg border border-white/10 bg-[#14161c] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#e5cfa0]">
                    {block.title}
                  </h3>
                  <button
                    onClick={() => copyText(block.key, block.content)}
                    className="flex min-h-[34px] items-center gap-1 rounded border border-white/10 px-2.5 text-[11px] text-[#cfc8ba] hover:border-[#b59352] cursor-pointer"
                  >
                    {copiedKey === block.key ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#b59352]" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>কপি</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#d2ccc0]">
                  {block.content}
                </pre>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Granular Audio Mixer */}
        {studioTab === 'audio' && (
          <div className="max-w-xl space-y-5 rounded-xl border border-white/10 bg-[#14161c] p-5">
            <label className="flex items-center justify-between text-sm">
              <span>সাবটাইটেল চালু রাখুন</span>
              <input
                type="checkbox"
                checked={showSubtitles}
                onChange={(e) => setShowSubtitles(e.target.checked)}
                className="h-5 w-5 accent-[#b59352]"
              />
            </label>

            {(
              [
                ['masterVolume', 'মাস্টার ভলিউম'],
                ['musicVolume', 'ব্যাকগ্রাউন্ড মিউজিক ও বৃষ্টির আবহ'],
                ['dialogueVolume', 'সংলাপ ও বাংলা ভয়েস (TTS)'],
                ['sfxVolume', 'তদন্ত সাউন্ড এফেক্ট'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <div className="flex justify-between text-xs text-[#cfc8ba]">
                  <span>{label}</span>
                  <span className="font-mono tabular-nums">{Math.round(audio[key] * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audio[key]}
                  onChange={(e) => onChangeAudio({ ...audio, [key]: Number(e.target.value) })}
                  className="mt-1.5 w-full accent-[#b59352]"
                />
              </div>
            ))}
          </div>
        )}
        {/* Tab 4: Character Suitability Audit & Licence Register */}
        {studioTab === 'audit' && (
          <CharacterAuditPanel language={language} activeCase={caseData} />
        )}
        {/* Tab 5: Live Studio Content Editor (text, images, voice clips, backup) */}
        {studioTab === 'editor' && (
          <ContentEditorPanel language={language} baseCase={rawCaseData} />
        )}
      </main>
    </div>
  );
}
