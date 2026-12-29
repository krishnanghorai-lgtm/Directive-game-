import { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  getCharacterAuditStats,
  REFERENCE_CATALOGUE,
  selectCharacterAsset,
} from '../data/characterRegistry';
import { toBengaliDigits } from '../data/meta';
import type { DetectiveCase, LanguageMode } from '../types/game';

interface CharacterAuditPanelProps {
  language: LanguageMode;
  activeCase: DetectiveCase;
}

const STATUS_BADGE: Record<string, string> = {
  APPROVED: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  'NEEDS REFINEMENT': 'border-amber-500/40 bg-amber-950/50 text-amber-300',
  'REPLACEMENT REQUIRED': 'border-red-500/40 bg-red-950/50 text-red-300',
  'LICENCE UNVERIFIED': 'border-orange-500/40 bg-orange-950/50 text-orange-300',
  'ASSET UNAVAILABLE': 'border-slate-500/40 bg-slate-900/50 text-slate-300',
};

export function CharacterAuditPanel({ language, activeCase }: CharacterAuditPanelProps) {
  const [filter, setFilter] = useState<'all' | 'approved' | 'archived'>('approved');
  const stats = getCharacterAuditStats();

  const records = REFERENCE_CATALOGUE.filter((r) => {
    if (filter === 'approved') return r.status === 'APPROVED';
    if (filter === 'archived') return r.status !== 'APPROVED';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Audit Summary Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-white/10 bg-[#14161c] p-4">
          <p className="text-[11px] text-[#9b9588]">
            {language === 'bn' ? 'মোট পরীক্ষিত রেফারেন্স' : 'Total Audited'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#f4efe4] tabular-nums">
            {toBengaliDigits(stats.totalInspected)}
          </p>
        </div>
        <div className="rounded-lg border border-emerald-500/25 bg-[#111916] p-4">
          <p className="text-[11px] text-emerald-300/80">
            {language === 'bn' ? 'অনুমোদিত (APPROVED)' : 'Approved'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
            {toBengaliDigits(stats.approved)}
          </p>
        </div>
        <div className="rounded-lg border border-red-500/25 bg-[#1b1212] p-4">
          <p className="text-[11px] text-red-300/80">
            {language === 'bn' ? 'প্রতিস্থাপিত (কার্টুন/অ্যানিমে)' : 'Replaced'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-red-300 tabular-nums">
            {toBengaliDigits(stats.replaced + stats.needsRefinement)}
          </p>
        </div>
        <div className="rounded-lg border border-orange-500/25 bg-[#1c1610] p-4">
          <p className="text-[11px] text-orange-300/80">
            {language === 'bn' ? 'লাইসেন্স অযাচাইকৃত' : 'Unverified Licence'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-orange-300 tabular-nums">
            {toBengaliDigits(stats.licenceUnverified)}
          </p>
        </div>
      </div>

      {/* Live Cast Assignment for Selected Case */}
      <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
        <h3 className="font-display text-lg font-semibold text-[#f4efe4]">
          {language === 'bn'
            ? `সক্রিয় কাস্ট ম্যাপিং — ${activeCase.titleBn}`
            : `Active Cast Mapping — ${activeCase.titleEn}`}
        </h3>
        <p className="mt-1 text-xs text-[#9b9588]">
          {language === 'bn'
            ? 'বয়স, লিঙ্গ এবং পেশা অনুযায়ী প্রতিটি সন্দেহভাজনের জন্য অনুমোদিত ফটোরিয়ালিস্টিক পোর্ট্রেট নির্ধারিত।'
            : 'Each suspect is deterministically mapped to an approved photorealistic Bengali portrait matching age, gender, and role.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {activeCase.suspects.map((s) => {
            const rec = selectCharacterAsset(s);
            return (
              <div
                key={s.id}
                className="overflow-hidden rounded-lg border border-white/10 bg-[#0d0e11]"
              >
                <div className="relative h-44 w-full overflow-hidden bg-[#14161c]">
                  <img
                    src={rec.filePath}
                    alt={s.nameBn}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute top-2 right-2 rounded bg-[#090a0d]/85 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    {rec.refId} · {rec.suitabilityScore}
                  </span>
                </div>
                <div className="p-3">
                  <p className="truncate font-display text-sm font-semibold text-[#f4efe4]">
                    {s.nameBn}
                  </p>
                  <p className="truncate text-[11px] text-[#b59352]">
                    {s.roleBn} · {toBengaliDigits(s.age)} ({s.gender})
                  </p>
                  <p className="mt-1 truncate text-[10px] text-[#8d887e]">{rec.labelBn}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reference Catalogue & Licence Register */}
      <section className="rounded-xl border border-white/10 bg-[#14161c] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#f4efe4]">
              {language === 'bn'
                ? 'রেফারেন্স ক্যাটালগ ও লাইসেন্স রেজিস্টার'
                : 'Reference Catalogue & Licence Register'}
            </h3>
            <p className="text-xs text-[#9b9588]">
              {language === 'bn'
                ? 'ওয়াটারমার্ক বা কার্টুন শৈলীর অসামঞ্জস্যপূর্ণ ছবি সক্রিয় গেমপ্লে থেকে সরিয়ে দেওয়া হয়েছে।'
                : 'Watermarked or stylistically inconsistent images are excluded from active gameplay.'}
            </p>
          </div>
          <div className="flex gap-1.5 text-xs">
            {(
              [
                ['approved', language === 'bn' ? 'অনুমোদিত' : 'Approved'],
                ['archived', language === 'bn' ? 'প্রতিস্থাপিত' : 'Replaced'],
                ['all', language === 'bn' ? 'সবগুলো' : 'All'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`min-h-[36px] rounded border px-3 cursor-pointer ${
                  filter === k
                    ? 'border-[#b59352] bg-[#211d15] text-[#f2dfb5]'
                    : 'border-white/10 text-[#9b9588] hover:border-white/25'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {records.map((rec) => (
            <article
              key={rec.refId}
              className="flex gap-3 rounded-lg border border-white/10 bg-[#0d0e11] p-3"
            >
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded bg-[#181a21]">
                <img
                  src={rec.filePath}
                  alt={rec.labelEn}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`h-full w-full ${
                    rec.refId === 'REF-001' ? 'object-contain object-bottom p-1' : 'object-cover object-top'
                  } ${rec.status !== 'APPROVED' ? 'opacity-65 grayscale-[35%]' : ''}`}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-medium text-[#b59352]">
                    {rec.refId} · {rec.suitabilityScore}/100
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                      STATUS_BADGE[rec.status] ?? ''
                    }`}
                  >
                    {rec.status === 'APPROVED' ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : (
                      <ShieldAlert className="h-3 w-3" />
                    )}
                    {rec.status}
                  </span>
                </div>
                <p className="truncate font-display text-sm font-semibold text-[#f4efe4]">
                  {language === 'bn' ? rec.labelBn : rec.labelEn}
                </p>
                <p className="text-[11px] text-[#b5b0a5] leading-snug">{rec.styleNoteBn}</p>
                <p className="text-[10px] text-[#8d887e]">
                  <strong>লাইসেন্স:</strong> {rec.licenceStatus} · {rec.fileSizeNote}
                </p>
                <p className="text-[10px] text-[#d4ae66]">{rec.decisionBn}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
