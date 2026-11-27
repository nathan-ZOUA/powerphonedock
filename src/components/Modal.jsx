import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };

/**
 * Fenêtre modale accessible (Échap, clic sur le fond, verrouillage du défilement).
 * `variant="drawer"` l'affiche comme un panneau latéral à droite.
 */
export default function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', variant = 'modal' }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  const isDrawer = variant === 'drawer';

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex bg-slate-950/60 backdrop-blur-sm ${
        isDrawer ? 'justify-end' : 'items-end justify-center p-0 sm:items-center sm:p-4'
      }`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        className={`flex max-h-full w-full flex-col bg-white shadow-2xl outline-none dark:bg-slate-900 ${
          isDrawer
            ? 'h-full max-w-md border-l border-slate-200 dark:border-slate-800'
            : `${SIZES[size]} max-h-[92vh] rounded-t-3xl border border-slate-200 sm:rounded-2xl dark:border-slate-800`
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost -mr-2 h-9 w-9 shrink-0 !p-0"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-5 py-3 sm:flex-row sm:justify-end dark:border-slate-800">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
