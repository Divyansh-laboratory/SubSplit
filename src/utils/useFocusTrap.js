import { useEffect, useRef } from 'react';

export default function useFocusTrap(containerRef, isOpen) {
  const previousFocus = useRef(null);

  useEffect(() => {
    if (!isOpen || !containerRef?.current) return;

    previousFocus.current = document.activeElement;
    const container = containerRef.current;
    const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    
    const focusTimer = setTimeout(() => {
      if (!container) return;
      const first = container.querySelector(focusableSelector);
      if (first && typeof first.focus === 'function') {
        first.focus({ preventScroll: true });
      }
    }, 16);

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      const focusable = [...container.querySelectorAll(focusableSelector)].filter(el => !el.disabled);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    container.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      container.removeEventListener('keydown', handleKeyDown);
      if (previousFocus.current && typeof previousFocus.current.focus === 'function') {
        try {
          previousFocus.current.focus({ preventScroll: true });
        } catch {
          // ignore
        }
      }
    };
  }, [isOpen, containerRef]);
}
