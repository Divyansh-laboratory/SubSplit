import { useEffect } from 'react';

let lockCount = 0;
let originalOverflow = '';

/**
 * Custom hook to lock body scrolling when a modal/drawer is active.
 * Uses reference counting so nested or sequentially transitioning modals
 * never deadlock document.body.style.overflow into 'hidden'.
 */
export function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked || typeof document === 'undefined') return;

    if (lockCount === 0) {
      originalOverflow = document.body.style.overflow || '';
      document.body.style.overflow = 'hidden';
    }
    lockCount++;

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        document.body.style.overflow = originalOverflow || '';
      }
    };
  }, [isLocked]);
}

export default useBodyScrollLock;
