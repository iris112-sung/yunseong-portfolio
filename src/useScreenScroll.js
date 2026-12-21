import { useEffect } from 'react';

export default function useScreenScroll(enabled, slug, reduced) {
  useEffect(() => {
    if (!enabled || reduced) return;
    const screens = Array.from(document.querySelectorAll(slug ? '#project-main > section' : '#main > .folio > section'));
    if (!screens.length) return;

    let delta = 0;
    let lastWheel = 0;
    let direction = 0;
    let destination = null;
    let started = 0;
    const reset = () => { destination = null; delta = 0; };

    function onWheel(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
          event.target.closest?.('select, input, textarea, [contenteditable=true]')) return;

      const now = performance.now();
      const sign = Math.sign(event.deltaY);
      const gap = now - lastWheel;
      lastWheel = now;
      const reversing = direction && direction !== sign;
      direction = sign;
      // Swallow momentum from the same gesture, not the next deliberate scroll.
      if (destination !== null && !reversing && (gap < 145 ||
          (Math.abs(scrollY - destination) > 2 && now - started < 850))) {
        event.preventDefault();
        return;
      }
      if (gap > 145 || reversing) delta = 0;

      const bounds = screens.map(node => node.getBoundingClientRect());
      const current = bounds.findIndex(rect => rect.bottom > innerHeight / 2);
      if (current < 0) return;
      const rect = bounds[current];
      // When a user expands a long case note, leave its interior scrollable.
      if (rect.height > innerHeight + 2 &&
          (sign > 0 ? rect.bottom > innerHeight + 2 : rect.top < -2)) {
        reset();
        return;
      }
      const partial = sign > 0 ? rect.top > 2 : rect.bottom < innerHeight - 2;
      const target = partial ? rect : bounds[current + sign];
      if (!target) return;
      event.preventDefault();
      delta += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(delta) < 12) return;
      delta = 0;
      started = now;
      destination = scrollY + (sign < 0 ? target.bottom - innerHeight : target.top);
      window.scrollTo({ top: destination, behavior: 'smooth' });
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [enabled, slug, reduced]);
}
