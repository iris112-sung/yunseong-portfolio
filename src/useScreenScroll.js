import { useEffect } from 'react';
import { cubicBezier } from 'motion';

const GESTURE_GAP = 120;
const SNAP_FRACTION = 0.10;
const RELEASE_DELAY = 140;
const REVERSE_THRESHOLD = 8;
const ARRIVAL_PAUSE = 260;
const pull = cubicBezier(0.42, 0, 0, 1);
const release = cubicBezier(0.25, 0.12, 0.32, 1);

export default function useScreenScroll(enabled, slug, reduced) {
  useEffect(() => {
    if (!enabled || reduced) return;
    const screens = Array.from(document.querySelectorAll(slug ? '#project-main > section' : '#main > .folio > section'));
    if (!screens.length) return;

    let preview = null;
    let lastWheel = 0;
    let previous = 0;
    let destination = null;
    let reverseTravel = 0;
    let snapFrame = null;
    let resumeAt = 0;
    let timeout;

    function clearPreview() {
      preview = null;
      document.documentElement.classList.remove('wheel-preview');
    }

    function stopMotion() {
      clearTimeout(timeout);
      if (snapFrame !== null) cancelAnimationFrame(snapFrame);
      snapFrame = null;
      if (destination !== null) window.scrollTo({ top: scrollY, behavior: 'instant' });
      destination = null;
      reverseTravel = 0;
    }

    function reset() {
      stopMotion();
      resumeAt = 0;
      clearPreview();
      previous = 0;
    }

    function finish() {
      if (snapFrame !== null) return;
      if (destination === null || Math.abs(scrollY - destination) > 2) return;
      clearTimeout(timeout);
      destination = null;
      reverseTravel = 0;
      clearPreview();
      // Anchor to arrival, not the last wheel event: momentum cannot extend the pause.
      resumeAt = performance.now() + ARRIVAL_PAUSE;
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

    function advance(top, velocity) {
      destination = top;
      if (velocity && Math.abs(top - scrollY) > 2) {
        // Native smooth scrolling starts at rest. Match its pull curve but
        // fade the incoming wheel velocity out over the first quarter.
        const start = scrollY;
        const distance = top - start;
        const duration = Math.min(600, Math.sqrt(Math.abs(distance)) * 16.5);
        const carryDistance = Math.sign(distance) * Math.min(velocity * duration, Math.abs(distance));
        const began = document.timeline.currentTime ?? performance.now();
        function tick(now) {
          const t = Math.max(0, Math.min(1, (now - began) / duration));
          const carry = carryDistance * t * Math.max(0, 1 - 4 * t) ** 2;
          window.scrollTo({ top: start + distance * pull(t) + carry, behavior: 'instant' });
          if (t < 1) {
            snapFrame = requestAnimationFrame(tick);
          } else {
            snapFrame = null;
            if (Math.abs(scrollY - top) <= 2) finish();
            else reset();
          }
        }
        snapFrame = requestAnimationFrame(tick);
        return;
      }
      window.scrollTo({ top: destination, behavior: 'smooth' });
      // Also release on interrupted scrolls and browsers without scrollend.
      timeout = setTimeout(() => {
        if (Math.abs(scrollY - destination) <= 2) finish();
        else reset();
      }, 900);
    }

    function returnToStart() {
      preview.returning = true;
      const from = scrollY;
      const distance = preview.start - from;
      const duration = Math.min(460, 155 + Math.abs(distance));
      const began = performance.now();
      function tick(now) {
        const t = Math.max(0, Math.min(1, (now - began) / duration));
        window.scrollTo({ top: from + distance * release(t), behavior: 'instant' });
        if (t < 1) snapFrame = requestAnimationFrame(tick);
        else reset();
      }
      snapFrame = requestAnimationFrame(tick);
    }

    function onWheel(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
          event.target.closest?.('select, input, textarea, [contenteditable=true]')) return;

      finish();
      const now = performance.now();
      const sign = Math.sign(event.deltaY);
      let amount = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      const reversing = previous * amount < 0;
      const elapsed = now - lastWheel;
      const fresh = !previous || reversing || elapsed > GESTURE_GAP;
      // Trackpads can round the end of a fling to many identical small ticks.
      const decaying = !fresh && Math.abs(amount) <= Math.abs(previous);
      lastWheel = now;
      previous = amount;

      if (now < resumeAt) {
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
        preview = { start: scrollY, top, sign, offset: 0, returning: false };
        // Native mandatory snapping would erase the first few pixels of travel.
        document.documentElement.classList.add('wheel-preview');
      } else {
        event.preventDefault();
      }

      if (destination !== null) {
        // Ignore momentum, but let a deliberate reversal take over mid-snap.
        reverseTravel = sign === preview.sign ? 0 : reverseTravel + Math.abs(amount);
        if (reverseTravel < REVERSE_THRESHOLD) return;
        amount = sign * reverseTravel;
      }
      clearTimeout(timeout);
      if (destination !== null || preview.returning) {
        stopMotion();
        preview.offset = scrollY - preview.start;
        preview.returning = false;
      }
      const following = preview.offset !== 0 && sign === preview.sign;
      preview.offset += amount;
      if (preview.sign * preview.offset <= 0) {
        // Resolve the opposite neighbor at the original boundary, keeping any overshoot.
        window.scrollTo({ top: preview.start, behavior: 'instant' });
        preview.sign = sign;
        preview.top = targetFor(sign);
        if (!preview.offset || preview.top === null) {
          reset();
          return;
        }
      }
      if (sign === preview.sign && Math.abs(preview.offset) >= innerHeight * SNAP_FRACTION) {
        // Keep direct tracking up to the threshold, including the crossing tick.
        if (following) {
          window.scrollTo({ top: preview.start + preview.sign * innerHeight * SNAP_FRACTION, behavior: 'instant' });
        }
        advance(preview.top, following ? Math.abs(amount) / Math.max(8, elapsed) : 0);
      } else {
        window.scrollTo({ top: preview.start + preview.offset, behavior: 'instant' });
        timeout = setTimeout(returnToStart, RELEASE_DELAY);
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scrollend', finish);
    window.addEventListener('hashchange', reset);
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    window.addEventListener('resize', reset);
    return () => {
      reset();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scrollend', finish);
      window.removeEventListener('hashchange', reset);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
      window.removeEventListener('resize', reset);
    };
  }, [enabled, slug, reduced]);
}
