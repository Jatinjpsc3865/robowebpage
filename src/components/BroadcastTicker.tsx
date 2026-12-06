import { Radio, Volume2, VolumeX } from 'lucide-react';
import { toggleSfx, useSfxEnabled } from '../utils/sfx';

const TICKER_ITEMS = [
  'OPEN PLAY FROM ₹50',
  '1V1 & 2V2 KNOCKOUT TOURNAMENTS',
  '₹4,700+ PRIZE POOL',
  'ON-SPOT DESK REGISTRATION',
  '6 IDENTICAL 4WD BOTS PROVIDED',
  'ZERO APP INSTALL • BROWSER CONTROL',
];

export function BroadcastTicker() {
  const repeatedSegment = TICKER_ITEMS.join('  •  ');
  const sfxOn = useSfxEnabled();

  return (
    <header
      aria-label="Arena broadcast ticker"
      className="sticky top-0 z-50 w-full overflow-hidden border-b border-[#00E676]/30 bg-[#0B0F19]/95 backdrop-blur-md"
    >
      <div className="relative flex items-center h-9 sm:h-10">
        {/* Left Broadcast Station Tag */}
        <div className="relative z-10 flex shrink-0 items-center gap-2 bg-[#00E676] px-3 sm:px-4 h-full text-[#0B0F19] font-display font-bold italic text-xs sm:text-sm tracking-wider uppercase [clip-path:polygon(0_0,100%_0,calc(100%-10px)_100%,0_100%)] pr-5">
          <span className="relative flex h-2 w-2">
            <span className="animate-pulse-live inline-flex h-full w-full bg-[#FF1744]" />
          </span>
          <Radio className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          <span className="hidden xs:inline sm:inline">ARENA FEED</span>
          <span className="sm:hidden">LIVE</span>
        </div>

        {/* Scrolling Marquee Strip */}
        <div className="relative flex-1 overflow-hidden">
          <div className="animate-ticker flex items-center whitespace-nowrap font-mono-hud text-[11px] sm:text-xs font-semibold tracking-[0.14em] text-[#F8FAFC]">
            <span className="px-4 text-[#00E676]">{repeatedSegment}</span>
            <span className="px-2 text-[#FFB300]" aria-hidden="true">
              //
            </span>
            <span className="px-4 text-[#F8FAFC]">{repeatedSegment}</span>
            <span className="px-2 text-[#FFB300]" aria-hidden="true">
              //
            </span>
            <span className="px-4 text-[#00E676]">{repeatedSegment}</span>
            <span className="px-2 text-[#FFB300]" aria-hidden="true">
              //
            </span>
            <span className="px-4 text-[#F8FAFC]">{repeatedSegment}</span>
            <span className="px-2 text-[#FFB300]" aria-hidden="true">
              //
            </span>
          </div>

          {/* Right Edge Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0B0F19] to-transparent"
          />
        </div>

        {/* Right Telemetry Chip + SFX Toggle Pill */}
        <div className="flex shrink-0 items-center gap-2 border-l border-[#00E676]/25 bg-[#111827] px-2.5 sm:px-3 h-full font-mono-hud text-[10px] sm:text-[11px] tracking-widest text-[#94A3B8]">
          <span className="hidden lg:inline text-[#FFB300]">3-DAY EVENT</span>
          <span className="hidden md:inline text-[#00E676]">ESP32/8266 WIFI</span>
          <button
            type="button"
            onClick={toggleSfx}
            aria-pressed={sfxOn}
            aria-label={sfxOn ? 'Disable Web Audio SFX' : 'Enable Web Audio SFX'}
            className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[10px] font-bold tracking-wider transition-colors cursor-pointer hud-chamfer-sm ${
              sfxOn
                ? 'border-[#00E676] bg-[#00E676]/15 text-[#00E676]'
                : 'border-white/15 bg-[#0B0F19] text-[#94A3B8] hover:border-[#00E676]/50 hover:text-[#F8FAFC]'
            }`}
          >
            {sfxOn ? (
              <Volume2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>SFX: {sfxOn ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
