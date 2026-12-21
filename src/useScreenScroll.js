import { useEffect } from 'react';

const GESTURE_GAP = 120;
const TRIGGER = 12;

export default function useScreenScroll(enabled, slug, reduced) {
  useEffect(() => {
    if (!enabled || reduced) return;
    const screens = Array.from(document.querySelectorAll(slug ? '#project-main > section' : '#main > .folio > section'));
    if (!screens.length) return;

    let delta = 0;
    let lastWheel = 0;
    let previous = 0;
    let destination = null;
    let queued = 0;
    let timeout;

    function reset() {
      clearTimeout(timeout);
      destination = null;
      queued = 0;
      delta = 0;
      previous = 0;
    }

    function finish() {
      if (destination === null || Math.abs(scrollY - destination) > 2) return;
      clearTimeout(timeout);
      destination = null;
      const next = queued;
      queued = 0;
      if (next) advance(targetFor(next));
    }

    function targetFor(sign) {
      const bounds = screens.map(node => node.getBoundingClientRect());
      const current = bounds.findIndex(rect => rect.bottom > innerHeight / 2);
      if (current < 0) return null;
      const rect = bounds[current];
      // When a user expands a long case note, leave its interior scrollable.
      if (rect.height > innerHeight + 2 &&
          (sign > 0 ? rect.bottom > innerHeight + 2 : rect.top < -2)) {
        return null;
      }
      const partial = sign > 0 ? rect.top > 2 : rect.bottom < innerHeight - 2;
      const target = partial ? rect : bounds[current + sign];
      if (!target) return null;
      return scrollY + (sign < 0 ? target.bottom - innerHeight : target.top);
    }

    function advance(top) {
      if (top === null) return;
      destination = top;
      window.scrollTo({ top: destination, behavior: 'smooth' });
      // Also release on interrupted scrolls and browsers without scrollend.
      timeout = setTimeout(() => {
        if (Math.abs(scrollY - destination) <= 2) finish();
        else reset();
      }, 900);
    }

    function onWheel(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
          event.target.closest?.('select, input, textarea, [contenteditable=true]')) return;

      finish();
      const now = performance.now();
      const sign = Math.sign(event.deltaY);
      const amount = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      const reversing = previous * amount < 0;
      const fresh = !previous || reversing || now - lastWheel > GESTURE_GAP;
      const decaying = !fresh && Math.abs(amount) < Math.abs(previous);
      lastWheel = now;
      if (reversing) reset();
      if (fresh) delta = 0;
      previous = amount;

      const moving = destination !== null;
      const top = moving ? null : targetFor(sign);
      if (!moving && top === null) {
        reset();
        return;
      }
      event.preventDefault();
      // While moving, queue only a distinct gesture. Once settled, steady
      // wheel ticks can continue immediately, but a fading tail cannot.
      if (!delta && (moving ? !fresh : decaying)) return;
      delta += amount;
      if (Math.abs(delta) < TRIGGER) return;
      delta = 0;
      if (moving) queued = sign;
      else advance(top);
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scrollend', finish);
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    return () => {
      reset();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scrollend', finish);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [enabled, slug, reduced]);
}
