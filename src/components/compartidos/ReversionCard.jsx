import { formatMoney } from '@/utils/format-money';
import { useDialogStore } from '@/store/use-dialog-store';
import { ExpenseStatus } from '@/utils/enums';
import SharedCard from './SharedCard';
import SharedCardButton from './SharedCardButton';
import StatusBadge from './StatusBadge';
import { t } from '@/i18n';
import { Trans } from 'react-i18next';

export default function ReversionCard({
    reversion,
    variant,
    onAceptar,
    onRechazar,
    onCancelar,
    loading,
}) {
    const isLoading = Boolean(loading);
    const loadingKind = loading?.kind ?? null;
    const porConfirmar = variant === 'porConfirmar';
    const requester = reversion.requester_name ?? t('common.theOtherPerson');

    const handleAceptar = () =>
        useDialogStore.getState().confirm({
            title: t('compartidos.revertThePayment'),
            message: t('shared.revertMessage', { expense: reversion.gasto_name }),
            tone: 'danger',
            confirmLabel: t('common.revert'),
            onConfirm: () => onAceptar(reversion.movement_id),
        });

    return (
        <SharedCard
            kind="reversion"
            expenseType={reversion.type}
            title={reversion.gasto_name}
            status={<StatusBadge status={ExpenseStatus.PENDING_APPROVAL} />}
            date={reversion.reversal_requested_at}
            subtitle={
                <Trans
                    i18nKey={
                        porConfirmar
                            ? 'shared.reversalRequestedBy'
                            : 'shared.reversalRequestedByYou'
                    }
                    values={{
                        name: requester,
                        amount: formatMoney(reversion.amount, reversion.currency_type),
                    }}
                    components={{
                        amount: <span className="font-semibold text-zinc-700 dark:text-zinc-200" />,
                    }}
                />
            }
            actions={
                porConfirmar ? (
                    <>
                        <SharedCardButton
                            tone="danger"
                            icon="close"
                            label={t('compartidos.reject')}
                            loading={loadingKind === 'rechazar'}
                            disabled={isLoading}
                            onClick={() => onRechazar(reversion.movement_id)}
                        />
                        <SharedCardButton
                            tone="approve"
                            icon="check"
                            label={t('common.accept')}
                            loading={loadingKind === 'aceptar'}
                            disabled={isLoading}
                            onClick={handleAceptar}
                        />
                    </>
                ) : (
                    <SharedCardButton
                        icon="close"
                        label={t('common.cancelRequest')}
                        loading={isLoading}
                        onClick={() => onCancelar(reversion.movement_id)}
                    />
                )
            }
        />
    );
}
