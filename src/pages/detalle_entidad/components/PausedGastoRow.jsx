import Icon from '@/components/Icon';
import { useDialogStore } from '@/store/use-dialog-store';
import { t } from '@/i18n';
import GastoRowSummary from './GastoRowSummary';

export default function PausedGastoRow({ gasto, onResume, onDelete }) {
    const counterparty = gasto.paused_counterparty_name;
    const resumeRequest = gasto.pending_resume_request;

    const confirmResume = () =>
        useDialogStore.getState().confirm({
            title: t('detalleEntidad.resumeExpense'),
            message: counterparty
                ? t('entity.resumeSharedExpenseMessage', { name: gasto.name, counterparty })
                : t('entity.resumeExpenseMessage', { name: gasto.name }),
            tone: 'primary',
            confirmLabel: t('common.resume'),
            onConfirm: onResume,
        });

    const confirmDelete = () =>
        useDialogStore.getState().confirm({
            title: t('detalleEntidad.deletePausedExpense'),
            message:
                gasto.can_restore === false
                    ? t('entity.deletePausedNotRestorableMessage', { name: gasto.name })
                    : t('entity.deletePausedExpenseMessage', { name: gasto.name }),
            tone: 'error',
            confirmLabel: t('common.delete'),
            onConfirm: onDelete,
        });

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 px-2">
            <div className="min-w-0 flex flex-col gap-1">
                <GastoRowSummary gasto={gasto} />
                {counterparty && (
                    <p className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <Icon name="group" className="text-sm" />
                        {t('entity.pausedSharedWith', { name: counterparty })}
                    </p>
                )}
                {resumeRequest && (
                    <p className="flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        <Icon name="pending_actions" className="text-sm" />
                        {resumeRequest.requested_by_me
                            ? t('entity.waitingResumeApproval', {
                                  name: counterparty ?? t('people.otherPerson'),
                              })
                            : t('entity.resumeRequestedByName', {
                                  name: counterparty ?? t('people.otherPerson'),
                              })}
                    </p>
                )}
            </div>

            <div className="shrink-0 ml-auto flex items-center gap-2">
                <button
                    type="button"
                    onClick={confirmDelete}
                    title={t('common.delete')}
                    aria-label={t('common.delete')}
                    className="flex items-center justify-center size-9 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                    <Icon name="delete" className="text-base" />
                </button>
                {!resumeRequest && (
                    <button
                        type="button"
                        onClick={confirmResume}
                        className="flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                        <Icon name="play_arrow" className="text-base" />
                        {t('common.resume')}
                    </button>
                )}
            </div>
        </div>
    );
}
