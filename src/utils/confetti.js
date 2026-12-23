// Safe confetti wrapper that honors prefers-reduced-motion and avoids race conditions
let confettiFn = null;
let importPromise = null;

export default function safeConfetti(options = {}) {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !document.createElement) return;
    
    // WCAG 2.2: Do not fire canvas particle bursts if user prefers reduced motion
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (confettiFn) {
      confettiFn(options);
    } else {
      if (!importPromise) {
        importPromise = import('canvas-confetti')
          .then((m) => {
            confettiFn = m.default || m;
            return confettiFn;
          })
          .catch(() => {
            // Gracefully ignore if blocked by shields or environment
            return null;
          });
      }
      importPromise.then((fn) => {
        if (typeof fn === 'function') {
          fn(options);
        }
      });
    }
  } catch (e) {
    // Silent failover for privacy shields
  }
}
