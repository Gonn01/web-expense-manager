import { useEffect } from 'react';

export function useDismiss(open, refs, onDismiss) {
    useEffect(() => {
        if (!open) return;
        const list = Array.isArray(refs) ? refs : [refs];

        const handlePointerDown = (e) => {
            if (!list.some((ref) => ref.current?.contains(e.target))) onDismiss();
        };
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onDismiss();
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, refs, onDismiss]);
}
