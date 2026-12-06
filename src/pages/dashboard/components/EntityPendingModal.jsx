import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import Icon from '@/components/Icon';
import AprobarModal from '@/components/compartidos/AprobarModal';
import { confirmRejectReceived } from '@/utils/confirm-reject-received';
import { useDialogStore } from '@/store/use-dialog-store';
import { sharedEntityPath } from '@/utils/shared-entity-path';
import { PendingKind } from './EntityPendingBar';
import { t } from '@/i18n';
import PendingRow from './PendingRow';

export default function EntityPendingModal({
    kind,
    entityId,
    entityName,
    items,
    shared,
    onResolved,
    onClose,
}) {
    const [aprobarTarget, setAprobarTarget] = useState(null);
    const yours = kind === PendingKind.YOURS;
    const empty = items.length === 0;

    useEffect(() => {
        if (empty && !aprobarTarget) onClose();
    }, [empty, aprobarTarget, onClose]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Escape' || aprobarTarget || useDialogStore.getState().current) return;
            onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [aprobarTarget, onClose]);

    const actionFor = (id) => shared.loadingActions.find((action) => action.id === `gasto-${id}`);

    const handleRechazar = (item) =>
        confirmRejectReceived(item, async () => {
            try {
                await shared.rechazar(item.id);
                await onResolved?.();
            } catch {}
        });

    const handleAprobar = async (financialEntityId, newEntityName) => {
        try {
            await shared.aprobar(aprobarTarget.id, financialEntityId, newEntityName);
            setAprobarTarget(null);
            await onResolved?.();
        } catch {}
    };

    if (empty && !aprobarTarget) return null;

    return createPortal(
        <>
            <div
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                onMouseDown={onClose}
            />
            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="entity-pending-title"
                onMouseDown={(e) => e.target === e.currentTarget && onClose()}
            >
                <div className="relative flex flex-col w-full max-w-lg max-h-full bg-white dark:bg-[#18211b] rounded-xl border border-slate-300 dark:border-[#3d5245] shadow-xl">
                    <div className="flex items-start justify-between gap-3 p-4 border-b border-slate-200 dark:border-white/10">
                        <h2
                            id="entity-pending-title"
                            className="min-w-0 break-words text-lg font-bold text-slate-900 dark:text-white"
                        >
                            {yours
                                ? t('dashboard.pendingYoursTitle', { entity: entityName })
                                : t('dashboard.pendingTheirsTitle', { entity: entityName })}
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label={t('common.close')}
                            className="cursor-pointer shrink-0 text-slate-500 dark:text-[#9eb7a8] hover:text-slate-900 dark:hover:text-white"
                        >
                            <Icon name="close" />
                        </button>
                    </div>

                    <ul className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5 px-4">
                        {items.map((item) => (
                            <PendingRow
                                key={item.id}
                                item={item}
                                yours={yours}
                                loading={actionFor(item.id)}
                                onAprobar={() => setAprobarTarget(item)}
                                onRechazar={() => handleRechazar(item)}
                            />
                        ))}
                    </ul>

                    <div className="flex justify-end p-4 border-t border-slate-200 dark:border-white/10">
                        <Link
                            to={sharedEntityPath(entityId)}
                            onClick={onClose}
                            className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                        >
                            {t('dashboard.goToShared')}
                            <Icon name="arrow_forward" className="text-base" />
                        </Link>
                    </div>
                </div>
            </div>

            {aprobarTarget && (
                <AprobarModal
                    open
                    gasto={aprobarTarget}
                    loading={actionFor(aprobarTarget.id)?.kind === 'aprobar'}
                    onClose={() => setAprobarTarget(null)}
                    onConfirm={handleAprobar}
                />
            )}
        </>,
        document.body,
    );
}
