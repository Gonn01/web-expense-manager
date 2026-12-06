import { useState } from 'react';
import Icon from '@/components/Icon';
import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import { t } from '@/i18n';
import GastoRowSummary from './GastoRowSummary';

export default function DeletedGastoRow({ gasto, restoring, onRestore }) {
    const [confirmOpen, setConfirmOpen] = useState(false);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 px-2">
            <GastoRowSummary gasto={gasto} />

            {gasto.can_restore === false ? (
                <span className="shrink-0 ml-auto flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                    <Icon name="lock" className="text-base" />
                    {t('entity.notRestorable')}
                </span>
            ) : (
                <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    disabled={restoring}
                    className="shrink-0 ml-auto flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                    <Icon
                        name={restoring ? 'progress_activity' : 'restore_from_trash'}
                        className={`text-base ${restoring ? 'animate-spin' : ''}`}
                    />
                    {t('common.restore')}
                </button>
            )}

            <ConfirmDeleteModal
                open={confirmOpen}
                title={t('detalleEntidad.restoreExpense')}
                message={
                    gasto.is_postponed
                        ? `${t('entity.restoreExpenseMessage', { name: gasto.name })} ${t('entity.restoreUnpostponed')}`
                        : t('entity.restoreExpenseMessage', { name: gasto.name })
                }
                confirmLabel={t('common.restore')}
                cancelLabel={t('common.cancel')}
                tone="primary"
                loading={restoring}
                onConfirm={async () => {
                    try {
                        await onRestore();
                    } finally {
                        setConfirmOpen(false);
                    }
                }}
                onCancel={() => setConfirmOpen(false)}
            />
        </div>
    );
}
