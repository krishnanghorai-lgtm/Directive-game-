import { useState } from 'react';
import { ArrowLeft, Award, CheckCircle2, Download, Pencil, RotateCcw, ShieldCheck, Smartphone } from 'lucide-react';
import { ALL_CASES } from '../data/cases';
import {
  ACHIEVEMENTS,
  DETECTIVE_PROFILE,
  DETECTIVE_RANKS,
  getNextRank,
  getRankByPoints,
  toBengaliDigits,
} from '../data/meta';
import { useOverrides } from '../contexts/OverridesContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { AudioSettings, CaseProgress, GameSaveData, GraphicsMode, LanguageMode } from '../types/game';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
}

function SubScreenHeader({ title, subtitle, onBack }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-[#0d0e11]/95 px-4 py-3 sm:px-8">
      <button
        onClick={onBack}
        className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-md border border-white/10 text-[#ece8df] transition hover:border-[#b59352] cursor-pointer"
        aria-label="Back"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <div>
        <h1 className="font-display text-lg font-semibold sm:text-xl">{title}</h1>
        {subtitle && <p className="text-xs text-[#9b9588]">{subtitle}</p>}
      </div>
    </header>
  );
}

/* Global Detective Notebook */
export function NotebookScreen({
  save,
  onBack,
  onOpenCase,
}: {
  save: GameSaveData;
  onBack: () => void;
  onOpenCase: (caseId: string) => void;
}) {
  const rank = getRankByPoints(save.totalPoints);
  const nextRank = getNextRank(save.totalPoints);
  const progressEntries = Object.values(save.caseProgress);
  const lang = save.language;
  const { getBrand, getEffectiveCase } = useOverrides();
  const brand = getBrand();

  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#ece8df]">
      <SubScreenHeader
        title={lang === 'bn' ? 'গোয়েন্দার ডায়েরি' : 'Detective Notebook'}
        subtitle={DETECTIVE_PROFILE.officeBn}
        onBack={onBack}
      />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-8">
        <div className="grid grid-cols-1 gap-6 rounded-xl border border-white/10 bg-[#14161c] p-5 md:grid-cols-12">
          <div className="md:col-span-4">
            <div
              className="relative flex h-80 w-full items-end justify-center overflow-hidden rounded-lg border border-[#b59352]/20"
              style={{
                background:
                  'radial-gradient(circle at 50% 24%, rgba(181,147,82,0.26) 0%, rgba(22,25,33,0.95) 60%, #090a0d 100%)',
              }}
            >
              <img
                src={brand.detectivePortraitUrl}
                alt={brand.detectiveNameBn}
                referrerPolicy="no-referrer"
                className="h-[96%] w-auto max-w-none object-contain object-bottom drop-shadow-[0_12px_26px_rgba(0,0,0,0.88)] [filter:brightness(0.94)_contrast(1.06)]"
              />
            </div>
          </div>
          <div className="flex flex-col justify-between md:col-span-8">
            <div>
              <p className="text-xs text-[#b59352]">
                {brand.detectiveProfessionBn} · {brand.detectiveLocationBn}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#f4efe4]">
                {brand.detectiveNameBn} ({toBengaliDigits(DETECTIVE_PROFILE.age)})
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#cfc8ba]">
                {brand.detectiveBioBn}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#d4ae66]">
                {DETECTIVE_PROFILE.traitsBn.map((t, i) => (
                  <span key={t}>
                    {t}
                    {i < DETECTIVE_PROFILE.traitsBn.length - 1 ? ' · ' : ''}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-lg bg-[#0d0e11] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#b59352] font-semibold">পদবি: {rank.titleBn}</span>
                <span className="font-mono text-[#ccc6ba] tabular-nums">
                  {toBengaliDigits(save.totalPoints)} পয়েন্ট
                </span>
              </div>
              {nextRank && (
                <p className="mt-1 text-[11px] text-[#9b9588]">
                  পরবর্তী পদবি “{nextRank.titleBn}”-এর জন্য আরও{' '}
                  {toBengaliDigits(nextRank.minPoints - save.totalPoints)} পয়েন্ট প্রয়োজন।
                </p>
              )}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#b59352]"
                  style={{
                    width: `${
                      nextRank
                        ? Math.min(100, ((save.totalPoints - rank.minPoints) / (nextRank.minPoints - rank.minPoints)) * 100)
                        : 100
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Recorded Case Notes */}
        <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
          <h3 className="font-display text-xl font-semibold text-[#f4efe4]">
            {lang === 'bn' ? 'তদন্তের রেকর্ডসমূহ' : 'Investigation Log'}
          </h3>
          {progressEntries.length === 0 ? (
            <p className="mt-3 text-sm text-[#9b9588]">
              {lang === 'bn'
                ? 'এখনো কোনো তদন্ত শুরু হয়নি। “কেস ফাইল” থেকে প্রথম মামলা শুরু করুন।'
                : 'No cases started yet.'}
            </p>
          ) : (
            <div className="mt-4 divide-y divide-white/10">
              {progressEntries.map((p: CaseProgress) => {
                const rawCase = ALL_CASES.find((item) => item.id === p.caseId);
                if (!rawCase) return null;
                const c = getEffectiveCase(rawCase);
                return (
                  <button
                    key={p.caseId}
                    onClick={() => onOpenCase(p.caseId)}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left transition hover:text-[#e5cfa0] cursor-pointer"
                  >
                    <div>
                      <p className="font-mono text-[11px] text-[#b59352]">
                        CASE {String(c.number).padStart(3, '0')}
                      </p>
                      <p className="text-sm font-medium">{c.titleBn}</p>
                      {p.notes && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#9b9588]">{p.notes}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-[#b59352]">
                      {p.status === 'solved' ? 'সমাধানকৃত' : 'চলমান'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

/* Global Evidence Board */
export function GlobalBoardScreen({
  save,
  onBack,
  onOpenCase,
}: {
  save: GameSaveData;
  onBack: () => void;
  onOpenCase: (caseId: string) => void;
}) {
  const { getEffectiveCase } = useOverrides();
  const allCollected = Object.values(save.caseProgress).flatMap((p) => {
    const rawCase = ALL_CASES.find((item) => item.id === p.caseId);
    if (!rawCase) return [];
    const c = getEffectiveCase(rawCase);
    return c.evidence
      .filter((e) => p.collectedEvidenceIds.includes(e.id))
      .map((e) => ({ caseItem: c, ev: e }));
  });

  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#ece8df]">
      <SubScreenHeader
        title={save.language === 'bn' ? 'সমন্বিত প্রমাণের বোর্ড' : 'Global Evidence Board'}
        subtitle={`${toBengaliDigits(allCollected.length)}টি সংগৃহীত প্রমাণ`}
        onBack={onBack}
      />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        {allCollected.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#14161c] p-12 text-center text-sm text-[#9b9588]">
            এখনো কোনো প্রমাণ সংগ্রহ করা হয়নি। যেকোনো কেস শুরু করে প্রমাণ সংগ্রহ করলে তা এখানে সাজানো হবে।
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {allCollected.map(({ caseItem, ev }) => (
              <button
                key={`${caseItem.id}-${ev.id}`}
                onClick={() => onOpenCase(caseItem.id)}
                className="rounded-lg border border-white/10 bg-[#14161c] p-4 text-left transition hover:border-[#b59352]/60 cursor-pointer"
              >
                <p className="font-mono text-[11px] text-[#b59352]">
                  CASE {String(caseItem.number).padStart(3, '0')} · {ev.categoryBn}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-[#f4efe4]">
                  {ev.nameBn}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#a8a296]">{ev.forensicNoteBn}</p>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

/* Achievements Screen */
export function AchievementsScreen({
  save,
  onBack,
}: {
  save: GameSaveData;
  onBack: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#ece8df]">
      <SubScreenHeader
        title={save.language === 'bn' ? 'অর্জনসমূহ ও পদবি' : 'Achievements & Ranks'}
        subtitle={`${toBengaliDigits(save.unlockedAchievements.length)}/${toBengaliDigits(ACHIEVEMENTS.length)} অর্জিত`}
        onBack={onBack}
      />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = save.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-lg border p-4 ${
                  unlocked
                    ? 'border-[#b59352]/60 bg-[#1b1812]'
                    : 'border-white/10 bg-[#14161c] opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {unlocked ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#b59352]" />
                    ) : (
                      <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#6e6960]" />
                    )}
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#f4efe4]">
                        {ach.titleBn}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#b5b0a5]">{ach.descriptionBn}</p>
                      <p className="mt-1.5 text-[11px] text-[#9b9588]">{ach.requirementBn}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#b59352] tabular-nums">
                    +{ach.points}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
          <h3 className="font-display text-lg font-semibold text-[#f4efe4]">
            গোয়েন্দা পদবির তালিকা
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {DETECTIVE_RANKS.map((r) => (
              <div
                key={r.level}
                className={`rounded-md p-3 text-xs ${
                  save.totalPoints >= r.minPoints
                    ? 'bg-[#211c14] text-[#f2dfb5]'
                    : 'bg-[#0d0e11] text-[#8b867d]'
                }`}
              >
                <p className="font-semibold">
                  {toBengaliDigits(r.level)}. {r.titleBn}
                </p>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums">
                  {toBengaliDigits(r.minPoints)}+ পয়েন্ট
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

/* Settings Screen */
export function SettingsScreen({
  language,
  graphicsMode,
  audio,
  lastSavedAt,
  onChangeLanguage,
  onChangeGraphicsMode,
  onChangeAudio,
  onResetSave,
  onOpenEditor,
  onBack,
}: {
  language: LanguageMode;
  graphicsMode: GraphicsMode;
  audio: AudioSettings;
  lastSavedAt: number;
  onChangeLanguage: (lang: LanguageMode) => void;
  onChangeGraphicsMode: (mode: GraphicsMode) => void;
  onChangeAudio: (next: AudioSettings) => void;
  onResetSave: () => void;
  onOpenEditor?: () => void;
  onBack: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const formattedSaved = new Date(lastSavedAt).toLocaleTimeString(
    language === 'bn' ? 'bn-IN' : 'en-IN',
    { hour: '2-digit', minute: '2-digit' }
  );

  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#ece8df]">
      <SubScreenHeader
        title={language === 'bn' ? 'সেটিংস' : 'Settings'}
        subtitle={
          language === 'bn'
            ? `শেষ সংরক্ষণ: ${formattedSaved} · অফলাইন ডেটা সক্রিয়`
            : `Last saved: ${formattedSaved} · Offline storage active`
        }
        onBack={onBack}
      />
      <main className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:px-8">
        <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
          <h2 className="font-display text-lg font-semibold text-[#f4efe4]">
            {language === 'bn' ? 'গ্রাফিক্স মোড (Android পারফরম্যান্স)' : 'Graphics Quality'}
          </h2>
          <p className="mt-1 text-xs text-[#9b9588]">
            {language === 'bn'
              ? 'কম শক্তিশালী Android ডিভাইসে “নিম্ন” মোড নির্বাচন করুন।'
              : 'Select Low mode for older Android devices and battery savings.'}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(
              [
                ['low', language === 'bn' ? 'নিম্ন' : 'Low'],
                ['medium', language === 'bn' ? 'মধ্যম' : 'Medium'],
                ['high', language === 'bn' ? 'উচ্চ' : 'High'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                onClick={() => onChangeGraphicsMode(mode)}
                className={`min-h-[44px] rounded-md border text-sm font-medium transition cursor-pointer ${
                  graphicsMode === mode
                    ? 'border-[#b59352] bg-[#b59352] text-[#0d0e11]'
                    : 'border-white/10 bg-[#0d0e11] text-[#ccc6ba] hover:border-white/25'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
          <h2 className="font-display text-lg font-semibold text-[#f4efe4]">
            {language === 'bn' ? 'ভাষা নির্বাচন' : 'Language'}
          </h2>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => onChangeLanguage('bn')}
              className={`min-h-[44px] flex-1 rounded-md border text-sm font-medium transition cursor-pointer ${
                language === 'bn'
                  ? 'border-[#b59352] bg-[#b59352] text-[#0d0e11]'
                  : 'border-white/10 bg-[#0d0e11] text-[#ccc6ba]'
              }`}
            >
              বাংলা (প্রাথমিক)
            </button>
            <button
              onClick={() => onChangeLanguage('en')}
              className={`min-h-[44px] flex-1 rounded-md border text-sm font-medium transition cursor-pointer ${
                language === 'en'
                  ? 'border-[#b59352] bg-[#b59352] text-[#0d0e11]'
                  : 'border-white/10 bg-[#0d0e11] text-[#ccc6ba]'
              }`}
            >
              English (Optional)
            </button>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-white/10 bg-[#14161c] p-5">
          <h2 className="font-display text-lg font-semibold text-[#f4efe4]">
            {language === 'bn' ? 'অডিও ও পরিবেশ' : 'Audio & Atmosphere'}
          </h2>

          {(
            [
              ['masterVolume', language === 'bn' ? 'মাস্টার ভলিউম' : 'Master Volume'],
              ['musicVolume', language === 'bn' ? 'মিউজিক ও বৃষ্টির আবহ' : 'Music & Ambience'],
              ['dialogueVolume', language === 'bn' ? 'সংলাপ ও ভয়েস (TTS)' : 'Dialogue & Voice'],
              ['sfxVolume', language === 'bn' ? 'সাউন্ড এফেক্ট (SFX)' : 'Sound Effects'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <div className="flex justify-between text-xs text-[#ccc6ba]">
                <span>{label}</span>
                <span className="font-mono tabular-nums">
                  {Math.round(audio[key] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audio[key]}
                onChange={(e) =>
                  onChangeAudio({ ...audio, [key]: Number(e.target.value) })
                }
                className="mt-2 w-full accent-[#b59352]"
              />
            </div>
          ))}

          {(
            [
              ['muted', language === 'bn' ? 'সব শব্দ নিঃশব্দ করুন' : 'Mute All Audio'],
              ['rainAmbience', language === 'bn' ? 'বৃষ্টির আবহ ও সাসপেন্স মিউজিক' : 'Rain Ambience & Drone'],
              ['sfxEnabled', language === 'bn' ? 'তদন্ত সাউন্ড এফেক্ট' : 'Investigation SFX'],
              ['voiceNarration', language === 'bn' ? 'বাংলা ভয়েস ন্যারেশন (TTS ফলব্যাক)' : 'Bengali Voice TTS'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex min-h-[42px] cursor-pointer items-center justify-between gap-3 text-sm">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={audio[key]}
                onChange={(e) => onChangeAudio({ ...audio, [key]: e.target.checked })}
                className="h-5 w-5 accent-[#b59352]"
              />
            </label>
          ))}
        </section>

        {/* PWA Install Block */}
        {!isInstalled && (
          <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-[#f4efe4]">
              <Smartphone className="h-5 w-5 text-[#b59352]" />
              <span>{language === 'bn' ? 'অ্যান্ড্রয়েড / মোবাইল অ্যাপ ইনস্টল' : 'Install as App'}</span>
            </h2>
            {isInstallable ? (
              <button
                onClick={install}
                className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#b59352] text-sm font-semibold text-[#0d0e11] transition hover:bg-[#cba764] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>অন্তরালে ইনস্টল করুন</span>
              </button>
            ) : isIOS ? (
              <p className="mt-2 text-xs leading-relaxed text-[#b9b3a7]">
                Safari ব্রাউজারে Share বাটনে ট্যাপ করে “Add to Home Screen” নির্বাচন করুন।
              </p>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-[#b9b3a7]">
                অফলাইন খেলার জন্য ব্রাউজার মেনু থেকে “Install App” বা “Add to Home screen” ব্যবহার করুন।
              </p>
            )}
          </section>
        )}

        {/* Studio Content Editor Shortcut */}
        {onOpenEditor && (
          <section className="rounded-xl border border-[#b59352]/30 bg-[#181612] p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-[#f4efe4]">
              <Pencil className="h-4 w-4 text-[#b59352]" />
              <span>{language === 'bn' ? 'স্টুডিও কন্টেন্ট এডিটর' : 'Studio Content Editor'}</span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#bdb7ab]">
              {language === 'bn'
                ? 'যেকোনো লেখা, শিরোনাম, ছবি, চরিত্রের পোর্ট্রেট, ব্যাকড্রপ, ভয়েস ক্লিপ এবং TTS কণ্ঠস্বর এখান থেকে সহজেই পরিবর্তন ও ব্যাকআপ করুন।'
                : 'Edit any text, image, suspect portrait, backdrop, voice clip, or TTS voice setting and export/import backups.'}
            </p>
            <button
              onClick={onOpenEditor}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#b59352] text-sm font-semibold text-[#0d0e11] transition hover:bg-[#cba764] cursor-pointer"
            >
              <Pencil className="h-4 w-4" />
              <span>{language === 'bn' ? 'এডিটর খুলুন' : 'Open Content Editor'}</span>
            </button>
          </section>
        )}

        {/* Reset Progress */}
        <section className="rounded-xl border border-[#b83232]/30 bg-[#181213] p-5">
          <h2 className="font-display text-base font-semibold text-[#f2c9c9]">
            {language === 'bn' ? 'সংরক্ষিত অগ্রগতি মুছে ফেলুন' : 'Reset Saved Progress'}
          </h2>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="mt-3 flex min-h-[42px] items-center gap-2 rounded-md border border-[#b83232]/50 px-4 text-xs text-[#f2c9c9] transition hover:bg-[#2a1516] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{language === 'bn' ? 'সব অগ্রগতি রিসেট করুন' : 'Reset All Data'}</span>
            </button>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  onResetSave();
                  setConfirmReset(false);
                }}
                className="min-h-[42px] rounded-md bg-[#9e2a2b] px-4 text-xs font-semibold text-white cursor-pointer"
              >
                নিশ্চিত করুন
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] rounded-md border border-white/15 px-4 text-xs text-[#ccc6ba] cursor-pointer"
              >
                বাতিল
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

/* About & Android APK Guide Screen */
export function AboutScreen({ language = 'bn', onBack }: { language?: LanguageMode; onBack: () => void }) {
  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#ece8df]">
      <SubScreenHeader
        title={language === 'bn' ? 'গেম সম্পর্কে ও অ্যান্ড্রয়েড APK গাইড' : 'About & Android APK Guide'}
        subtitle="অন্তরালে – The Bengali Detective Files"
        onBack={onBack}
      />
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-8 text-sm leading-relaxed text-[#d2ccc0]">
        <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
          <h2 className="font-display text-xl font-semibold text-[#f4efe4]">
            অন্তরালে — প্রতিটি অপরাধের পেছনে লুকিয়ে থাকে একটি সত্য
          </h2>
          <p className="mt-2">
            পশ্চিমবঙ্গের বাস্তব শহর ও লোকালয়ের আবহে নির্মিত এই গোয়েন্দা তদন্ত গেমে মোট ১০টি অধ্যায়ে ১০০টি স্বতন্ত্র কেস রয়েছে। প্রথম ৫টি কেস গভীর সংলাপ, ফরেনসিক লেন্স, অসঙ্গতি ধরা ও প্রমাণের বোর্ডসহ পূর্ণাঙ্গভাবে নির্মিত।
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#f4efe4]">
            <ShieldCheck className="h-5 w-5 text-[#b59352]" />
            <span>Capacitor দিয়ে Android APK তৈরি</span>
          </h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs text-[#c7c1b5]">
            <li>প্রোজেক্টে <code className="font-mono text-[#e5cfa0]">npm install</code> এবং <code className="font-mono text-[#e5cfa0]">npm run build</code> চালান।</li>
            <li>Capacitor যুক্ত করুন: <code className="font-mono text-[#e5cfa0]">npm install @capacitor/core @capacitor/cli @capacitor/android</code></li>
            <li>Android প্ল্যাটফর্ম তৈরি করুন: <code className="font-mono text-[#e5cfa0]">npx cap add android</code></li>
            <li>বিল্ড সিঙ্ক করুন: <code className="font-mono text-[#e5cfa0]">npx cap sync android</code></li>
            <li>Android Studio-তে খুলুন: <code className="font-mono text-[#e5cfa0]">npx cap open android</code> এবং Build → Build APK(s) নির্বাচন করুন।</li>
          </ol>
          <p className="mt-3 text-xs text-[#9b9588]">
            বিস্তারিত ডকুমেন্টেশন ও টেস্টিং চেকলিস্ট প্রোজেক্টের <code className="font-mono">docs/ANDROID_APK_GUIDE.md</code> ফাইলে দেওয়া আছে।
          </p>
        </section>
      </main>
    </div>
  );
}
