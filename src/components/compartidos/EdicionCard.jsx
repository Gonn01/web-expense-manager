import { useDialogStore } from '@/store/use-dialog-store';
import { describeSharedEdit } from '@/utils/shared-edit';
import { isPauseRequest } from '@/utils/expense-pause';
import { ExpenseStatus } from '@/utils/enums';
import SharedCard from './SharedCard';
import SharedCardButton from './SharedCardButton';
import StatusBadge from './StatusBadge';
import { t } from '@/i18n';

export default function EdicionCard({
    edicion,
    variant,
    onAprobar,
    onRechazar,
    onCancelar,
    loading,
}) {
    const isLoading = Boolean(loading);
    const loadingKind = loading?.kind ?? null;
    const porConfirmar = variant === 'porConfirmar';
    const requester = edicion.requester_name ?? t('common.theOtherPerson');
    const lines = describeSharedEdit(edicion.changes, edicion);
    const pause = isPauseRequest(edicion.changes) ? edicion.changes.paused : null;
    const requestTitle =
        pause === null
            ? porConfirmar
                ? t('detail.editRequestedByName', { name: requester })
                : t('compartidos.youAskedToEditThisExpense')
            : porConfirmar
              ? t(pause ? 'detail.pauseRequestedByName' : 'detail.resumeRequestedByName', {
                    name: requester,
                })
              : t(
                    pause
                        ? 'compartidos.youAskedToPauseThisExpense'
                        : 'compartidos.youAskedToResumeThisExpense',
                );

    const handleAprobar = () =>
        useDialogStore.getState().confirm({
            title:
                pause === null
                    ? t('compartidos.approveTheEdit')
                    : t(pause ? 'compartidos.approveThePause' : 'compartidos.approveTheResume'),
            message:
                pause === null
                    ? t('shared.approveEditMessage', {
                          name: edicion.gasto_name,
                          changes: lines.join('\n'),
                      })
                    : t(pause ? 'shared.approvePauseMessage' : 'shared.approveResumeMessage', {
                          name: edicion.gasto_name,
                      }),
            tone: 'info',
            confirmLabel: t('compartidos.approve'),
            onConfirm: () => onAprobar(edicion.id),
        });

    return (
        <SharedCard
            kind="edicion"
            expenseType={edicion.type}
            title={edicion.gasto_name}
            status={<StatusBadge status={ExpenseStatus.PENDING_APPROVAL} />}
            date={edicion.created_at}
            subtitle={requestTitle}
            actions={
                porConfirmar ? (
                    <>
                        <SharedCardButton
                            tone="danger"
                            icon="close"
                            label={t('compartidos.reject')}
                            loading={loadingKind === 'rechazar'}
                            disabled={isLoading}
                            onClick={() => onRechazar(edicion.id)}
                        />
                        <SharedCardButton
                            tone="approve"
                            icon="check"
                            label={t('compartidos.approve')}
                            loading={loadingKind === 'aprobar'}
                            disabled={isLoading}
                            onClick={handleAprobar}
                        />
                    </>
                ) : (
                    <SharedCardButton
                        icon="close"
                        label={t('common.cancelRequest')}
                        loading={isLoading}
                        onClick={() => onCancelar(edicion.id)}
                    />
                )
            }
        >
            {lines.length > 0 && (
                <ul className="space-y-0.5 rounded-md bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-700 dark:bg-white/5 dark:text-zinc-200">
                    {lines.map((line) => (
                        <li key={line}>{line}</li>
                    ))}
                </ul>
            )}
        </SharedCard>
    );
}
