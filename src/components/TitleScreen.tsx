import { BookOpen, FolderOpen, Award, Settings, Info, LayoutGrid, Download, Video, Clapperboard } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { getRankByPoints, toBengaliDigits } from '../data/meta';
import type { GraphicsMode, LanguageMode, ScreenView } from '../types/game';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOverrides } from '../contexts/OverridesContext';

interface TitleScreenProps {
  language: LanguageMode;
  graphicsMode?: GraphicsMode;
  totalPoints: number;
  solvedCount: number;
  totalCases: number;
  hasActiveCase: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onNavigate: (view: ScreenView) => void;
}

export function TitleScreen({
  language,
  graphicsMode = 'high',
  totalPoints,
  solvedCount,
  totalCases,
  hasActiveCase,
  onStartNew,
  onContinue,
  onNavigate,
}: TitleScreenProps) {
  const rank = getRankByPoints(totalPoints);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { overrides, getBrand } = useOverrides();
  const brand = getBrand();
  const heroSrc = overrides.backdrops.heroKolkataNoir || ASSETS.heroKolkataNoir;

  const menuItems: { view: ScreenView; labelBn: string; labelEn: string; icon: typeof FolderOpen }[] = [
    { view: 'creator', labelBn: 'ক্রিয়েটর মোড', labelEn: 'Creator Mode', icon: Video },
    { view: 'studio', labelBn: 'ডিরেক্টর স্টুডিও', labelEn: 'Director Studio', icon: Clapperboard },
    { view: 'cases', labelBn: 'কেস ফাইল লাইব্রেরি', labelEn: 'Case Library', icon: FolderOpen },
    { view: 'notebook', labelBn: 'গোয়েন্দার ডায়েরি', labelEn: 'Detective Notebook', icon: BookOpen },
    { view: 'board', labelBn: 'প্রমাণের বোর্ড', labelEn: 'Evidence Board', icon: LayoutGrid },
    { view: 'achievements', labelBn: 'অর্জনসমূহ', labelEn: 'Achievements', icon: Award },
    { view: 'settings', labelBn: 'সেটিংস', labelEn: 'Settings', icon: Settings },
    { view: 'about', labelBn: 'গেম সম্পর্কে', labelEn: 'About', icon: Info },
  ];

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0d0e11]">
      {/* Live atmospheric Kolkata backdrop */}
      <img
        src={heroSrc}
        alt="বৃষ্টির রাতে উত্তর কলকাতার রাস্তা"
        referrerPolicy="no-referrer"
        className={`${
          graphicsMode === 'high' ? 'animate-ken-burns ' : ''
        }pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70`}
      />
      {/* Measured scrim keeping left negative space deep and calm for Bengali typography */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(9,10,13,0.96) 0%, rgba(9,10,13,0.84) 44%, rgba(9,10,13,0.42) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(9,10,13,0.6) 0%, transparent 25%, transparent 70%, rgba(9,10,13,0.95) 100%)',
        }}
      />
      <AtmosphereCanvas mode="rain" graphicsMode={graphicsMode} />

      {/* Minimal top strip */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-10 sm:py-6">
        <div className="flex items-center gap-3 text-xs text-[#cfc8ba] tabular-nums">
          <span className="font-mono tracking-wider text-[#b59352]">
            {language === 'bn' ? rank.titleBn : rank.titleEn}
          </span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span>
            {language === 'bn'
              ? `${toBengaliDigits(solvedCount)}/${toBengaliDigits(totalCases)} সমাধান`
              : `${solvedCount}/${totalCases} Solved`}
          </span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span>
            {language === 'bn'
              ? `${toBengaliDigits(totalPoints)} পয়েন্ট`
              : `${totalPoints} pts`}
          </span>
        </div>

        {!isInstalled && (isInstallable || isIOS) && (
          <button
            onClick={() => (isInstallable ? install() : onNavigate('settings'))}
            className="flex min-h-[40px] items-center gap-2 rounded-md border border-[#b59352]/40 bg-[#14161c]/80 px-3 py-1.5 text-xs font-medium text-[#e5cfa0] transition hover:border-[#b59352] hover:bg-[#1e212a] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{language === 'bn' ? 'অ্যাপ ইনস্টল' : 'Install App'}</span>
          </button>
        )}
      </header>

      {/* Main focal title & vertical mobile-friendly command stack */}
      <main className="relative z-10 flex flex-1 flex-col justify-center px-5 py-6 sm:px-10 lg:px-16">
        <div className="grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 animate-fade-up">
            {/* Bespoke SVG Title Lockup */}
            <div className="mb-4">
              <svg
                viewBox="0 0 380 28"
                className="h-6 w-auto text-[#b59352]"
                aria-hidden="true"
              >
                <line x1="0" y1="14" x2="48" y2="14" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="58" cy="14" r="3.5" fill="#a83232" />
                <text
                  x="72"
                  y="18"
                  fill="currentColor"
                  fontSize="11"
                  letterSpacing="3"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {brand.subtitleEn}
                </text>
              </svg>
            </div>

            <h1 className="font-display text-5xl font-bold leading-[1.15] tracking-tight text-[#f4efe4] sm:text-6xl lg:text-7xl">
              {brand.gameTitleBn}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d2ccc0] sm:text-lg">
              {language === 'bn'
                ? brand.taglineBn
                : '“Behind every crime hides a single truth.”'}
            </p>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#a8a296]">
              {language === 'bn'
                ? `${brand.detectiveLocationBn}-র ${brand.detectiveProfessionBn} ${brand.detectiveNameBn}-এর সাথে পশ্চিমবঙ্গের ১০০টি রহস্যের তদন্ত করুন—প্রমাণ খুঁজুন, জেরা করুন এবং মিথ্যার জাল ভেদ করুন।`
                : `Investigate 100 mysteries across West Bengal with independent investigator ${brand.detectiveNameEn}—inspect clues, read micro-expressions, and expose contradictions.`}
            </p>

            {/* Primary CTA Stack */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={hasActiveCase ? onContinue : onStartNew}
                className="flex min-h-[50px] items-center justify-center rounded-md bg-[#b59352] px-7 py-3 text-base font-semibold text-[#0d0e11] transition hover:bg-[#cba764] active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                {hasActiveCase
                  ? language === 'bn'
                    ? 'তদন্ত চালিয়ে যান'
                    : 'Resume Investigation'
                  : language === 'bn'
                    ? 'নতুন তদন্ত'
                    : 'New Investigation'}
              </button>

              {hasActiveCase && (
                <button
                  onClick={onStartNew}
                  className="flex min-h-[50px] items-center justify-center rounded-md border border-white/20 bg-[#14161c]/70 px-6 py-3 text-sm font-medium text-[#ece8df] transition hover:border-[#b59352]/60 hover:bg-[#1a1d24] whitespace-nowrap cursor-pointer"
                >
                  {language === 'bn' ? 'নতুন কেস শুরু করুন' : 'Start Fresh Case'}
                </button>
              )}
            </div>

            {/* Secondary Menu Grid (touch-friendly >= 48px height) */}
            <nav
              aria-label={language === 'bn' ? 'মূল মেনু' : 'Main Menu'}
              className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:max-w-xl"
            >
              {menuItems.map(({ view, labelBn, labelEn, icon: Icon }) => (
                <button
                  key={view}
                  onClick={() => onNavigate(view)}
                  className="flex min-h-[48px] items-center gap-2.5 rounded-md border border-white/10 bg-[#12141a]/80 px-4 py-2.5 text-left text-sm font-medium text-[#ddd7cb] transition hover:border-[#b59352]/50 hover:bg-[#1b1e27] hover:text-[#f5eedc] cursor-pointer"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#b59352]" />
                  <span className="truncate">{language === 'bn' ? labelBn : labelEn}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Subtle Detective Portrait Anchor on Desktop */}
          <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
            <div className="relative w-80 overflow-hidden rounded-xl border border-[#b59352]/25 bg-[#0e1015]/90 shadow-2xl">
              <div
                className="relative flex h-[26rem] items-end justify-center overflow-hidden"
                style={{
                  background:
                    'radial-gradient(circle at 50% 24%, rgba(181,147,82,0.28) 0%, rgba(24,27,36,0.94) 56%, #0a0b0e 100%)',
                }}
              >
                <img
                  src={brand.detectivePortraitUrl}
                  alt={brand.detectiveNameBn}
                  referrerPolicy="no-referrer"
                  className="h-[96%] w-auto max-w-none object-contain object-bottom drop-shadow-[0_14px_30px_rgba(0,0,0,0.88)] [filter:brightness(0.94)_contrast(1.06)]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090a0d] via-[#090a0d]/85 to-transparent p-4 pt-16">
                  <p className="font-display text-lg font-semibold text-[#f4efe4]">{brand.detectiveNameBn}</p>
                  <p className="text-xs text-[#b59352]">{brand.detectiveProfessionBn} · {brand.detectiveLocationBn}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet control hint footer */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-xs text-[#9b9588] sm:px-10">
        <span>
          {language === 'bn'
            ? 'স্পর্শ বা ক্লিক করে তদন্ত করুন · Enter শুরু · ১০টি অধ্যায় · ১০০টি কেস'
            : 'Tap or click to investigate · Enter Start · 10 Chapters · 100 Cases'}
        </span>
        <span className="font-mono text-[11px] text-[#8a857b]">OFFLINE READY</span>
      </footer>
    </div>
  );
}
