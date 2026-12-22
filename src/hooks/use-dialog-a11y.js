import { useEffect, useRef } from 'react';

const FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useDialogA11y(open, onEscape) {
    const dialogRef = useRef(null);
    const escapeRef = useRef(onEscape);

    useEffect(() => {
        escapeRef.current = onEscape;
    }, [onEscape]);

    useEffect(() => {
        if (!open) return;
        const previous = document.activeElement;
        const dialog = dialogRef.current;
        const initial =
            dialog?.querySelector('[data-autofocus]') ?? dialog?.querySelector(FOCUSABLE);
        initial?.focus();

        const onKey = (e) => {
            if (e.key === 'Escape') {
                e.stopPropagation();
                escapeRef.current?.();
                return;
            }
            if (e.key !== 'Tab' || !dialog) return;
            const items = [...dialog.querySelectorAll(FOCUSABLE)];
            if (items.length === 0) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };

        window.addEventListener('keydown', onKey, true);
        return () => {
            window.removeEventListener('keydown', onKey, true);
            if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
        };
    }, [open]);

    return dialogRef;
}
