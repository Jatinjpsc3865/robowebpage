import { useState } from 'react';
import { Trophy } from 'lucide-react';

type BracketMode = '1v1' | '2v2';

const BRACKET_META: Record<
  BracketMode,
  {
    label: string;
    entryFee: string;
    firstPrize: string;
    secondPrize: string;
    slotPrefix: string;
    schedule: string;
  }
> = {
  '1v1': {
    label: '1v1 KNOCKOUT (₹200 | ₹1,200 1st / ₹800 2nd)',
    entryFee: '₹200 / player',
    firstPrize: '₹1,200 + Certificate',
    secondPrize: '₹800 + Certificate',
    slotPrefix: 'P',
    schedule: 'DAY 2 (~3 HRS)',
  },
  '2v2': {
    label: '2v2 SQUAD KNOCKOUT (₹300 | ₹1,700 1st / ₹1,000 2nd)',
    entryFee: '₹300 / team',
    firstPrize: '₹1,700 + Certificates',
    secondPrize: '₹1,000 + Certificates',
    slotPrefix: 'T',
    schedule: 'DAY 3 (~3 HRS)',
  },
};

const SEED_COUNT = 16;
const seedIndices = Array.from({ length: SEED_COUNT }, (_, i) => i);
const qfIndices = Array.from({ length: 8 }, (_, i) => i);
const sfIndices = Array.from({ length: 4 }, (_, i) => i);
const finIndices = Array.from({ length: 2 }, (_, i) => i);

const seedY = (i: number) => 56 + i * 29.5;
const qfY = (q: number) => (seedY(q * 2) + seedY(q * 2 + 1)) * 0.5;
const sfY = (s: number) => (qfY(s * 2) + qfY(s * 2 + 1)) * 0.5;
const finY = (f: number) => (sfY(f * 2) + sfY(f * 2 + 1)) * 0.5;
const champY = (finY(0) + finY(1)) * 0.5;

export function TournamentBracket() {
  const [mode, setMode] = useState<BracketMode>('1v1');
  const [activeSeed, setActiveSeed] = useState<number | null>(null);

  const meta = BRACKET_META[mode];

  const activeQf = activeSeed !== null ? Math.floor(activeSeed / 2) : null;
  const activeSf = activeSeed !== null ? Math.floor(activeSeed / 4) : null;
  const activeFin = activeSeed !== null ? Math.floor(activeSeed / 8) : null;

  const lineColor = (isActive: boolean) => {
    if (activeSeed === null) return 'rgba(0, 230, 118, 0.25)';
    return isActive ? '#FFB300' : 'rgba(148, 163, 184, 0.14)';
  };

  const lineWidth = (isActive: boolean) => (isActive ? 2 : 1);

  return (
    <div id="tournament" className="mt-14 pt-12 border-t border-[#00E676]/20 scroll-mt-14">
      {/* Header & Interactive Mode Switcher */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono-hud text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FFB300]">
            [ SINGLE-ELIMINATION TREE // NO 3RD-PLACE MATCH ]
          </p>
          <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold italic uppercase text-[#F8FAFC]">
            PATH TO THE TROPHY
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            Hover or tap any walk-in seed slot (01–16) to trace its single-elimination path to the
            Grand Finale. Minimum 12 entries required per bracket.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tournament bracket mode"
          className="flex flex-wrap gap-2"
        >
          {(['1v1', '2v2'] as BracketMode[]).map((key) => {
            const selected = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setMode(key);
                  setActiveSeed(null);
                }}
                className={`hud-chamfer-sm px-3.5 py-2 font-mono-hud text-[11px] font-bold tracking-wider border transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#FFB300] bg-[#FFB300] text-[#0B0F19]'
                    : 'border-[#FFB300]/35 bg-[#111827] text-[#F8FAFC] hover:border-[#FFB300]'
                }`}
              >
                {BRACKET_META[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimalist Horizontally Scrollable Vector Bracket Tree */}
      <div className="border border-[#00E676]/20 bg-[#111827]/70 p-4 sm:p-6 hud-chamfer">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 font-mono-hud text-[11px] text-[#94A3B8]">
          <span className="text-[#00E676]">
            {meta.schedule} • ENTRY: {meta.entryFee}
          </span>
          <span>
            1ST: <strong className="text-[#FFB300]">{meta.firstPrize}</strong> • 2ND:{' '}
            <strong className="text-[#F8FAFC]">{meta.secondPrize}</strong>
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="relative mx-auto min-w-[860px] max-w-[960px] h-[530px] select-none">
            {/* SVG Vector Connector Lines + Column Labels */}
            <svg
              viewBox="0 0 920 530"
              className="absolute inset-0 h-full w-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Round Column Headers */}
              <text
                x="68"
                y="22"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                ROUND OF 16
              </text>
              <text
                x="278"
                y="22"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                QUARTERFINALS
              </text>
              <text
                x="468"
                y="22"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                SEMIFINALS
              </text>
              <text
                x="658"
                y="22"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                GRAND FINALE
              </text>
              <text
                x="842"
                y="22"
                textAnchor="middle"
                fill="#FFB300"
                fontSize="9.5"
                fontWeight="bold"
                fontFamily="JetBrains Mono, monospace"
              >
                CHAMPION
              </text>

              {/* R16 -> QF Connectors */}
              {seedIndices.map((i) => {
                const q = Math.floor(i / 2);
                const isActive = activeSeed === i;
                const y1 = seedY(i);
                const y2 = qfY(q);
                return (
                  <path
                    key={`r16-${i}`}
                    d={`M 126 ${y1} H 174 V ${y2} H 222`}
                    fill="none"
                    stroke={lineColor(isActive)}
                    strokeWidth={lineWidth(isActive)}
                    style={{ transition: 'stroke 0.2s ease, stroke-width 0.2s ease' }}
                  />
                );
              })}

              {/* QF -> SF Connectors */}
              {qfIndices.map((q) => {
                const s = Math.floor(q / 2);
                const isActive = activeQf === q;
                const y1 = qfY(q);
                const y2 = sfY(s);
                return (
                  <path
                    key={`qf-${q}`}
                    d={`M 334 ${y1} H 373 V ${y2} H 412`}
                    fill="none"
                    stroke={lineColor(isActive)}
                    strokeWidth={lineWidth(isActive)}
                    style={{ transition: 'stroke 0.2s ease, stroke-width 0.2s ease' }}
                  />
                );
              })}

              {/* SF -> Final Connectors */}
              {sfIndices.map((s) => {
                const f = Math.floor(s / 2);
                const isActive = activeSf === s;
                const y1 = sfY(s);
                const y2 = finY(f);
                return (
                  <path
                    key={`sf-${s}`}
                    d={`M 524 ${y1} H 563 V ${y2} H 602`}
                    fill="none"
                    stroke={lineColor(isActive)}
                    strokeWidth={lineWidth(isActive)}
                    style={{ transition: 'stroke 0.2s ease, stroke-width 0.2s ease' }}
                  />
                );
              })}

              {/* Finalists -> Trophy Connector */}
              {finIndices.map((f) => {
                const isActive = activeFin === f;
                const y1 = finY(f);
                return (
                  <path
                    key={`fin-${f}`}
                    d={`M 714 ${y1} H 748 V ${champY} H 782`}
                    fill="none"
                    stroke={lineColor(isActive)}
                    strokeWidth={lineWidth(isActive)}
                    style={{ transition: 'stroke 0.2s ease, stroke-width 0.2s ease' }}
                  />
                );
              })}
            </svg>

            {/* Interactive 16 Starting Walk-In Seed Slots */}
            {seedIndices.map((i) => {
              const isSelected = activeSeed === i;
              const isDimmed = activeSeed !== null && !isSelected;
              const topPct = (seedY(i) / 530) * 100;
              return (
                <button
                  key={`seed-${i}`}
                  type="button"
                  onPointerEnter={() => setActiveSeed(i)}
                  onPointerLeave={() => setActiveSeed(null)}
                  onClick={() => setActiveSeed((prev) => (prev === i ? null : i))}
                  style={{ top: `${topPct}%`, left: '1.1%', width: '12.6%' }}
                  className={`absolute -translate-y-1/2 h-[22px] px-2 border text-left font-mono-hud text-[10px] tracking-wider transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'border-[#FFB300] bg-[#FFB300]/20 text-[#FFB300] shadow-[0_0_12px_rgba(255,179,0,0.3)]'
                      : isDimmed
                        ? 'border-white/10 bg-[#0B0F19]/60 text-[#94A3B8]/40'
                        : 'border-[#00E676]/30 bg-[#0B0F19] text-[#F8FAFC] hover:border-[#FFB300]'
                  }`}
                >
                  <span>
                    {meta.slotPrefix}
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] text-[#94A3B8]">WALK-IN</span>
                </button>
              );
            })}

            {/* Quarterfinal Nodes */}
            {qfIndices.map((q) => {
              const isOnPath = activeQf === q;
              const isDimmed = activeSeed !== null && !isOnPath;
              const topPct = (qfY(q) / 530) * 100;
              return (
                <div
                  key={`qf-node-${q}`}
                  style={{ top: `${topPct}%`, left: '24.1%', width: '12.2%' }}
                  className={`absolute -translate-y-1/2 h-[26px] px-2.5 border font-mono-hud text-[10px] flex items-center justify-between transition-all ${
                    isOnPath
                      ? 'border-[#FFB300] bg-[#FFB300]/15 text-[#FFB300]'
                      : isDimmed
                        ? 'border-white/10 bg-[#0B0F19]/50 text-[#94A3B8]/40'
                        : 'border-white/15 bg-[#0B0F19] text-[#94A3B8]'
                  }`}
                >
                  <span>QF 0{q + 1}</span>
                  <span>WIN</span>
                </div>
              );
            })}

            {/* Semifinal Nodes */}
            {sfIndices.map((s) => {
              const isOnPath = activeSf === s;
              const isDimmed = activeSeed !== null && !isOnPath;
              const topPct = (sfY(s) / 530) * 100;
              return (
                <div
                  key={`sf-node-${s}`}
                  style={{ top: `${topPct}%`, left: '44.8%', width: '12.2%' }}
                  className={`absolute -translate-y-1/2 h-[28px] px-2.5 border font-mono-hud text-[10px] flex items-center justify-between transition-all ${
                    isOnPath
                      ? 'border-[#FFB300] bg-[#FFB300]/15 text-[#FFB300]'
                      : isDimmed
                        ? 'border-white/10 bg-[#0B0F19]/50 text-[#94A3B8]/40'
                        : 'border-white/15 bg-[#0B0F19] text-[#94A3B8]'
                  }`}
                >
                  <span>SF 0{s + 1}</span>
                  <span>TOP 4</span>
                </div>
              );
            })}

            {/* Grand Finale Nodes */}
            {finIndices.map((f) => {
              const isOnPath = activeFin === f;
              const isDimmed = activeSeed !== null && !isOnPath;
              const topPct = (finY(f) / 530) * 100;
              return (
                <div
                  key={`fin-node-${f}`}
                  style={{ top: `${topPct}%`, left: '65.4%', width: '12.2%' }}
                  className={`absolute -translate-y-1/2 h-[30px] px-2.5 border font-mono-hud text-[10px] flex items-center justify-between transition-all ${
                    isOnPath
                      ? 'border-[#FFB300] bg-[#FFB300]/15 text-[#FFB300]'
                      : isDimmed
                        ? 'border-white/10 bg-[#0B0F19]/50 text-[#94A3B8]/40'
                        : 'border-[#00E676]/30 bg-[#0B0F19] text-[#F8FAFC]'
                  }`}
                >
                  <span>FINAL {f + 1}</span>
                  <span>TOP 2</span>
                </div>
              );
            })}

            {/* Championship Trophy Node */}
            <div
              style={{ top: `${(champY / 530) * 100}%`, left: '85%', width: '13.8%' }}
              className={`absolute -translate-y-1/2 border p-3 text-center transition-all hud-chamfer-sm ${
                activeSeed !== null
                  ? 'border-[#FFB300] bg-[#FFB300]/15 shadow-[0_0_24px_rgba(255,179,0,0.25)]'
                  : 'border-[#FFB300]/50 bg-[#0B0F19]'
              }`}
            >
              <Trophy className="mx-auto h-6 w-6 text-[#FFB300]" aria-hidden="true" />
              <div className="mt-1.5 font-display text-xs font-bold italic uppercase text-[#F8FAFC]">
                CHAMPION
              </div>
              <div className="mt-0.5 font-mono-hud text-[10px] font-bold text-[#FFB300]">
                {mode === '1v1' ? '₹1,200' : '₹1,700'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
