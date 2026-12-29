import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Search, Star, Video } from 'lucide-react';
import { ALL_CASES, getCasesByChapter, isChapterUnlocked } from '../data/cases';
import { getEpisodeFormat } from '../data/episodeBuilder';
import { CHAPTERS, toBengaliDigits } from '../data/meta';
import { useOverrides } from '../contexts/OverridesContext';
import type { CaseProgress, DetectiveCase, LanguageMode } from '../types/game';

interface CaseFilesScreenProps {
  language: LanguageMode;
  caseProgress: Record<string, CaseProgress>;
  solvedCount: number;
  onBack: () => void;
  onSelectCase: (caseData: DetectiveCase) => void;
  onOpenCreator?: (caseData: DetectiveCase) => void;
}

export function CaseFilesScreen({
  language,
  caseProgress,
  solvedCount,
  onBack,
  onSelectCase,
  onOpenCreator,
}: CaseFilesScreenProps) {
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'handcrafted' | 'solved' | 'unsolved'>('all');
  const { getEffectiveCase } = useOverrides();

  const visibleCases = useMemo(() => {
    const base = (query.trim() ? ALL_CASES : getCasesByChapter(selectedChapter)).map((c) =>
      getEffectiveCase(c)
    );

    return base.filter((c) => {
      const progress = caseProgress[c.id];
      const matchesQuery =
        !query.trim() ||
        c.titleBn.toLowerCase().includes(query.toLowerCase()) ||
        c.titleEn.toLowerCase().includes(query.toLowerCase()) ||
        c.locationBn.toLowerCase().includes(query.toLowerCase()) ||
        String(c.number).includes(query.trim());
      if (!matchesQuery) return false;
      if (filterMode === 'handcrafted') return c.isFullyHandcrafted;
      if (filterMode === 'solved') return progress?.status === 'solved';
      if (filterMode === 'unsolved') return progress?.status !== 'solved';
      return true;
    });
  }, [selectedChapter, query, filterMode, caseProgress, getEffectiveCase]);

  const activeChapterObj = CHAPTERS.find((ch) => ch.id === selectedChapter) ?? CHAPTERS[0];
  const chapterUnlocked = isChapterUnlocked(activeChapterObj.id, solvedCount);

  return (
    <div className="min-h-screen bg-[#0d0e11] text-[#ece8df]">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/10 bg-[#0d0e11]/95 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-md border border-white/10 text-[#ece8df] transition hover:border-[#b59352]/60 cursor-pointer"
            aria-label={language === 'bn' ? 'ফিরে যান' : 'Back'}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-semibold sm:text-xl">
              {language === 'bn' ? 'কেস ফাইল আর্কাইভ' : 'Case File Archive'}
            </h1>
            <p className="text-xs text-[#9b9588] tabular-nums">
              {language === 'bn'
                ? `${toBengaliDigits(ALL_CASES.length)}টি তদন্ত · ${toBengaliDigits(solvedCount)}টি সমাধান`
                : `${ALL_CASES.length} Cases · ${solvedCount} Solved`}
            </p>
          </div>
        </div>

        <div className="relative hidden w-64 sm:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8f897d]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'bn' ? 'কেস খুঁজুন...' : 'Search cases...'}
            className="min-h-[40px] w-full rounded-md border border-white/10 bg-[#15171d] pl-9 pr-3 text-sm text-[#ece8df] placeholder-[#7d786e] focus:border-[#b59352] focus:outline-none"
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
        {/* Mobile search */}
        <div className="relative mb-4 sm:hidden">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8f897d]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'bn' ? 'কেস নম্বর বা শিরোনাম খুঁজুন...' : 'Search case...'}
            className="min-h-[44px] w-full rounded-md border border-white/10 bg-[#15171d] pl-9 pr-3 text-sm text-[#ece8df] placeholder-[#7d786e] focus:border-[#b59352] focus:outline-none"
          />
        </div>

        {/* Chapter selector rail */}
        {!query.trim() && (
          <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
            {CHAPTERS.map((ch) => {
              const unlocked = isChapterUnlocked(ch.id, solvedCount);
              const chCases = getCasesByChapter(ch.id);
              const chSolved = chCases.filter((c) => caseProgress[c.id]?.status === 'solved').length;
              const isSelected = ch.id === selectedChapter;
              return (
                <button
                  key={ch.id}
                  onClick={() => setSelectedChapter(ch.id)}
                  className={`flex min-h-[56px] shrink-0 flex-col items-start justify-center rounded-md border px-4 py-2 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#b59352] bg-[#1a1814] text-[#f5eedc]'
                      : 'border-white/10 bg-[#14161c] text-[#b9b3a7] hover:border-white/25'
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium">
                    {!unlocked && <Lock className="h-3 w-3 text-[#9b9588]" />}
                    <span>
                      {language === 'bn' ? `অধ্যায় ${toBengaliDigits(ch.id)}` : `Ch ${ch.id}`}
                    </span>
                    <span className="font-mono text-[11px] text-[#8d877b] tabular-nums">
                      {toBengaliDigits(chSolved)}/{toBengaliDigits(chCases.length)}
                    </span>
                  </span>
                  <span className="mt-0.5 max-w-[180px] truncate text-xs text-[#ece8df]">
                    {language === 'bn' ? ch.titleBn : ch.titleEn}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active chapter summary + filter bar */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            {!query.trim() ? (
              <>
                <p className="text-xs text-[#b59352]">
                  {language === 'bn'
                    ? `অধ্যায় ${toBengaliDigits(activeChapterObj.id)} · ${activeChapterObj.locationBn}`
                    : `Chapter ${activeChapterObj.id} · ${activeChapterObj.locationBn}`}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#f4efe4]">
                  {language === 'bn' ? activeChapterObj.titleBn : activeChapterObj.titleEn}
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-[#a6a094]">
                  {activeChapterObj.subtitleBn}
                </p>
                {!chapterUnlocked && (
                  <p className="mt-2 text-xs text-[#d08a4e]">
                    {language === 'bn'
                      ? `স্বাভাবিকভাবে আনলক করতে মোট ${toBengaliDigits(activeChapterObj.requiredSolved)}টি কেস সমাধান করুন (তবে সব ফাইল তদন্তের জন্য দেখা ও খেলা যাবে)।`
                      : `Recommended after ${activeChapterObj.requiredSolved} solved cases (all files remain accessible for review).`}
                  </p>
                )}
              </>
            ) : (
              <h2 className="font-display text-xl font-semibold text-[#f4efe4]">
                {language === 'bn'
                  ? `অনুসন্ধান ফলাফল (${toBengaliDigits(visibleCases.length)})`
                  : `Search Results (${visibleCases.length})`}
              </h2>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#14161c] p-1">
            {(
              [
                ['all', language === 'bn' ? 'সব' : 'All'],
                ['handcrafted', language === 'bn' ? 'প্রধান ৫টি' : 'Core 5'],
                ['unsolved', language === 'bn' ? 'অসমাপ্ত' : 'Open'],
                ['solved', language === 'bn' ? 'সমাধানকৃত' : 'Solved'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilterMode(key)}
                className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                  filterMode === key
                    ? 'bg-[#b59352] text-[#0d0e11]'
                    : 'text-[#b6b0a3] hover:text-[#ece8df]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Case Grid */}
        {visibleCases.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#9b9588]">
            {language === 'bn' ? 'কোনো কেস খুঁজে পাওয়া যায়নি।' : 'No matching cases found.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCases.map((c) => {
              const prog = caseProgress[c.id];
              const isSolved = prog?.status === 'solved';
              const isStarted = prog?.status === 'in_progress';
              const fmt = getEpisodeFormat(c);
              return (
                <div
                  key={c.id}
                  className="group flex min-h-[186px] flex-col justify-between rounded-lg border border-white/10 bg-[#14161c] p-4 text-left transition hover:border-[#b59352]/60 hover:bg-[#191c24]"
                >
                  <button
                    onClick={() => onSelectCase(c)}
                    className="w-full flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#9b9588] tabular-nums">
                      <span className="font-mono text-[#b59352]">
                        CASE {String(c.number).padStart(3, '0')}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="text-[11px] text-[#9b9588]">{fmt.durationBn}</span>
                        {c.isFullyHandcrafted && (
                          <span className="text-[#d4ae66]">
                            {language === 'bn' ? 'পূর্ণাঙ্গ' : 'Featured'}
                          </span>
                        )}
                        {isSolved && <CheckCircle2 className="h-4 w-4 text-[#b59352]" />}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#f2ede2] group-hover:text-[#e5cfa0]">
                      {language === 'bn' ? c.titleBn : c.titleEn}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#a8a296]">
                      {c.summaryBn}
                    </p>
                  </button>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/5 pt-3 text-xs text-[#9b9588]">
                    <span className="truncate">
                      {c.category} · {c.difficulty}
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      {onOpenCreator && (
                        <button
                          onClick={() => onOpenCreator(c)}
                          className="flex min-h-[30px] items-center gap-1 rounded border border-white/10 px-2 text-[11px] text-[#cfc8ba] hover:border-[#b59352] hover:text-[#f2dfb5] cursor-pointer"
                          title={language === 'bn' ? 'ক্রিয়েটর মোডে খুলুন' : 'Open in Creator Mode'}
                        >
                          <Video className="h-3 w-3 text-[#b59352]" />
                          <span>{language === 'bn' ? 'রেকর্ড' : 'Rec'}</span>
                        </button>
                      )}
                      {isSolved ? (
                        <span className="flex items-center gap-0.5 text-[#b59352]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < (prog?.bestRating ?? 0)
                                  ? 'fill-[#b59352] text-[#b59352]'
                                  : 'text-white/20'
                              }`}
                            />
                          ))}
                        </span>
                      ) : isStarted ? (
                        <span className="font-medium text-[#d4ae66]">
                          {language === 'bn' ? 'চলমান' : 'In Progress'}
                        </span>
                      ) : (
                        <span className="tabular-nums font-mono text-[11px] text-[#8d877b]">
                          +{c.pointsReward}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
