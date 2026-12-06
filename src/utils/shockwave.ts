import type React from 'react';

export function triggerCtaShockwave(e: React.PointerEvent<HTMLElement>): void {
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  target.style.setProperty('--ripple-x', `${x}px`);
  target.style.setProperty('--ripple-y', `${y}px`);
  target.classList.remove('is-rippling');
  // Force reflow so rapid taps restart the ::after keyframe cleanly
  void target.offsetWidth;
  target.classList.add('is-rippling');
}
