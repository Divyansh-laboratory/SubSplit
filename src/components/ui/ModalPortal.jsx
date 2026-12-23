import { createPortal } from 'react-dom';

/**
 * Portals children directly to document.body.
 * Guarantees that modals escape any parent CSS stacking context (such as
 * animated page containers, transforms, overflow settings, or sibling footers).
 */
export default function ModalPortal({ children }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}
