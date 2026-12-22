import { useId } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/Icon';
import { useDialogA11y } from '@/hooks/use-dialog-a11y';

export default function InvitationDialogFrame({ icon, title, description, onClose, children }) {
    const titleId = useId();
    const descriptionId = useId();
    const dialogRef = useDialogA11y(true, onClose);

    return createPortal(
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description ? descriptionId : undefined}
                className="w-[90vw] max-w-sm rounded-xl bg-white dark:bg-[#111714] p-6 border border-slate-200 dark:border-[#29382f] shadow-lg text-slate-900 dark:text-white"
            >
                <div className="flex items-start gap-3 mb-4">
                    <Icon name={icon} className="text-primary text-2xl shrink-0" />
                    <div className="min-w-0">
                        <h2 id={titleId} className="text-lg font-bold">
                            {title}
                        </h2>
                        {description && (
                            <p
                                id={descriptionId}
                                className="text-sm text-slate-500 dark:text-[#9eb7a8] mt-1 break-words"
                            >
                                {description}
                            </p>
                        )}
                    </div>
                </div>
                {children}
            </div>
        </div>,
        document.body,
    );
}
