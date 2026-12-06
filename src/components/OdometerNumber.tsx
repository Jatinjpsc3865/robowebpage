import { useEffect, useRef, useState } from 'react';

interface OdometerNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  formatLocale?: boolean;
  durationMs?: number;
  className?: string;
}

export function OdometerNumber({
  value,
  prefix = '',
  suffix = '',
  formatLocale = false,
  durationMs = 450,
  className = '',
}: OdometerNumberProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [displayValue, setDisplayValue] = useState<number>(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || hasAnimatedRef.current) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      hasAnimatedRef.current = true;
      setDisplayValue(value);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      hasAnimatedRef.current = true;
      setDisplayValue(value);
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            observer.disconnect();

            const start = performance.now();
            const animate = (now: number) => {
              const t = Math.min(1, (now - start) / durationMs);
              // Fast digital odometer ease-out
              const eased = 1 - Math.pow(1 - t, 3);
              setDisplayValue(Math.round(value * eased));
              if (t < 1) {
                rafId = window.requestAnimationFrame(animate);
              } else {
                setDisplayValue(value);
              }
            };
            setDisplayValue(0);
            rafId = window.requestAnimationFrame(animate);
            break;
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, durationMs]);

  const formatted = formatLocale
    ? displayValue.toLocaleString('en-IN')
    : String(displayValue);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
