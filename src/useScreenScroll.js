import { useEffect } from 'react';

const GESTURE_GAP = 120;
const SNAP_FRACTION = 0.10;
const SNAP_DURATION = 520;
const RELEASE_DELAY = 220;
const RETURN_DURATION = 500;
const ARRIVAL_PAUSE = 260;

export default function useScreenScroll(enabled, slug, reduced) {
  useEffect(() => {
    if (!enabled || reduced) return;
    const screens = Array.from(document.querySelectorAll(slug ? '#project-main > section' : '#main > .folio > section'));
    if (!screens.length) return;

    let preview = null;
    let lastWheel = 0;
    let previous = 0;
    let animation = null;
    let frame = 0;
    let resumeAt = 0;
    let timeout;

    function clearPreview() {
      preview = null;
      document.documentElement.classList.remove('wheel-preview');
    }

    function reset() {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      frame = 0;
      animation = null;
      resumeAt = 0;
      clearPreview();
      previous = 0;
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

    function render(now) {
      frame = 0;
      if (animation) {
        const { start, distance, time, duration, slope, returning } = animation;
        const t = Math.min(1, Math.max(0, (now - time) / duration));
        // Ease out of rest with zero acceleration on release; keep wheel velocity on a snap.
        const progress = returning
          ? t ** 3 * (10 - 15 * t + 6 * t * t)
          : t * t * (3 - 2 * t) + slope * t * (1 - t) ** 2;
        window.scrollTo({ top: start + distance * progress, behavior: 'instant' });
        if (t === 1) {
          animation = null;
          clearPreview();
          if (!returning) resumeAt = performance.now() + ARRIVAL_PAUSE;
          return;
        }
      } else {
        // Coalesce wheel events and soften discrete ticks before the threshold.
        const dt = Math.max(1, now - preview.time);
        const gap = preview.start + preview.offset - preview.y;
        const step = gap * (1 - Math.exp(-dt / 16));
        const settled = Math.abs(gap - step) < 0.5;
        preview.y += settled ? gap : step;
        preview.velocity = step / dt;
        preview.time = now;
        window.scrollTo({ top: preview.y, behavior: 'instant' });
        if (settled) return;
      }
      frame = requestAnimationFrame(render);
    }

    function settle(returning) {
      const now = performance.now();
      const start = scrollY;
      const distance = (returning ? preview.start : preview.top) - start;
      const duration = returning ? RETURN_DURATION : SNAP_DURATION;
      // An input event can run just before the frame with an earlier timestamp.
      // Continue from the last painted position rather than repeating that frame.
      const time = returning ? now : Math.max(preview.time, now - 16);
      const speed = now - preview.time < 50 ? preview.velocity : 0;
      const slope = returning ? 0 : Math.min(1.8, Math.max(0.6, speed * duration / distance));
      animation = { start, distance, time, duration, slope, returning };
      if (!frame) frame = requestAnimationFrame(render);
    }

    function onWheel(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
          event.target.closest?.('select, input, textarea, [contenteditable=true]')) return;

      const now = performance.now();
      const sign = Math.sign(event.deltaY);
      const amount = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      const reversing = previous * amount < 0;
      const fresh = !previous || reversing || now - lastWheel > GESTURE_GAP;
      // Trackpads can round the end of a fling to many identical small ticks.
      const decaying = !fresh && Math.abs(amount) <= Math.abs(previous);
      lastWheel = now;
      previous = amount;

      // Never queue ticks from an ongoing transition or its inertial tail.
      if ((animation && !animation.returning) || now < resumeAt) {
        event.preventDefault();
        return;
      }
      if (!preview) {
        const top = targetFor(sign);
        if (top === null) {
          reset();
          return;
        }
        event.preventDefault();
        if (resumeAt && decaying) return;
        resumeAt = 0;
        preview = { start: scrollY, top, sign, offset: 0, y: scrollY, time: now, velocity: 0 };
        // Native mandatory snapping would erase the first few pixels of travel.
        document.documentElement.classList.add('wheel-preview');
      } else {
        event.preventDefault();
      }

      clearTimeout(timeout);
      if (animation?.returning) {
        animation = null;
        preview.offset = scrollY - preview.start;
        preview.y = scrollY;
        preview.time = now;
        preview.velocity = 0;
      }
      preview.offset += amount;
      const travel = preview.sign * preview.offset;
      if (travel <= 0) {
        window.scrollTo({ top: preview.start, behavior: 'instant' });
        reset();
      } else if (travel >= innerHeight * SNAP_FRACTION) {
        settle(false);
      } else {
        if (!frame) frame = requestAnimationFrame(render);
        timeout = setTimeout(() => settle(true), RELEASE_DELAY);
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('hashchange', reset);
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    window.addEventListener('resize', reset);
    return () => {
      reset();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('hashchange', reset);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
      window.removeEventListener('resize', reset);
    };
  }, [enabled, slug, reduced]);
}
