import { useEffect, useState } from 'react';
import { selectCharacterAsset } from '../data/characterRegistry';
import { EXPRESSION_META } from '../data/meta';
import type { ExpressionState, GraphicsMode, LanguageMode, Suspect } from '../types/game';

interface SuspectPortraitProps {
  suspect: Suspect;
  expression: ExpressionState;
  language: LanguageMode;
  graphicsMode?: GraphicsMode;
  compact?: boolean;
  suspicionLevel?: number;
  overrideSrc?: string;
}

export function SuspectPortrait({
  suspect,
  expression,
  language,
  graphicsMode = 'high',
  compact = false,
  suspicionLevel = 0,
  overrideSrc,
}: SuspectPortraitProps) {
  const [blink, setBlink] = useState(false);
  const exprMeta = EXPRESSION_META[expression] ?? EXPRESSION_META.neutral;

  // Natural non-repetitive eye-blink interval (disabled in low graphics mode)
  useEffect(() => {
    if (compact || graphicsMode === 'low') return;
    let timeoutId = 0;
    const schedule = () => {
      const delay = 2600 + Math.random() * 2800;
      timeoutId = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 135);
        schedule();
      }, delay);
    };
    schedule();
    return () => window.clearTimeout(timeoutId);
  }, [compact, graphicsMode, suspect.id]);

  const motionClass =
    graphicsMode === 'low'
      ? ''
      : graphicsMode === 'medium'
        ? expression === 'shocked'
          ? 'animate-shock'
          : ''
        : exprMeta.motion;

  const assetRecord = selectCharacterAsset(suspect);

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-[#14161b] ${
        compact ? 'h-20 w-20 shrink-0' : 'h-72 sm:h-80 w-full'
      }`}
    >
      <div
        className={`relative h-full w-full ${motionClass}`}
        style={{ filter: exprMeta.filter, transition: 'filter 280ms ease' }}
      >
        <img
          src={overrideSrc || assetRecord.filePath}
          alt={suspect.nameBn}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top select-none"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, transparent 45%, rgba(9,10,13,0.48) 100%)',
          }}
        />
        {!compact && graphicsMode !== 'low' && (
          <div
            className="pointer-events-none absolute inset-x-0 top-[29%] h-[8%] bg-[#0d0e11] transition-opacity duration-100"
            style={{ opacity: blink ? 0.16 : 0 }}
          />
        )}
      </div>

      {!compact && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090a0d] via-[#090a0d]/80 to-transparent px-4 pt-12 pb-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="font-display text-lg font-semibold leading-tight text-[#ece8df]">
                {language === 'bn' ? suspect.nameBn : suspect.nameEn}
              </p>
              <p className="mt-0.5 text-xs text-[#b5b0a5]">{suspect.roleBn}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium" style={{ color: exprMeta.accent }}>
                {language === 'bn' ? exprMeta.labelBn : exprMeta.labelEn}
              </p>
              <p className="font-mono text-[11px] text-[#9b9588] tabular-nums">
                {exprMeta.pulseRate}
              </p>
            </div>
          </div>

          {suspicionLevel > 0 && (
            <div className="mt-2">
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#b83232] transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, suspicionLevel))}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
