import Icon from '@/components/Icon';
import { formatMoney } from '@/utils/format-money';
import { useDialogStore } from '@/store/use-dialog-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import { ExpenseStatus } from '@/utils/enums';
import SharedCard from './SharedCard';
import SharedCardButton from './SharedCardButton';
import StatusBadge from './StatusBadge';
import { t } from '@/i18n';
import { Trans } from 'react-i18next';

export default function PagoCompartidoCard({
    pago,
    variant,
    pendingCount = 1,
    onConfirmar,
    onRechazar,
    onRetirar,
    loading,
}) {
    const isLoading = Boolean(loading);
    const loadingKind = loading?.kind ?? null;
    const porConfirmar = variant === 'porConfirmar';
    const marcadoEnSesion = useSettlementStore(
        (s) =>
            porConfirmar &&
            pago.sibling_purchase_id != null &&
            Boolean(s.checkedExpenses[String(pago.sibling_purchase_id)]),
    );

    const respond = (kind, action) => {
        if (!marcadoEnSesion) return action(pago.movement_id);
        const confirming = kind === 'confirm';
        useDialogStore.getState().confirm({
            title: confirming
                ? t('compartidos.markedPaymentConfirmTitle')
                : t('compartidos.markedPaymentRejectTitle'),
            message: confirming
                ? t('compartidos.markedPaymentConfirmMessage', { expense: pago.gasto_name })
                : t('compartidos.markedPaymentRejectMessage', { expense: pago.gasto_name }),
            tone: confirming ? 'primary' : 'danger',
            confirmLabel: confirming ? t('common.confirm') : t('compartidos.reject'),
            onConfirm: () => action(pago.movement_id),
        });
    };

    const handleRetirar = () =>
        useDialogStore.getState().confirm({
            title: t('common.withdrawThePayment'),
            message: t('shared.withdrawMessage', {
                expense: pago.gasto_name,
                name: pago.counterparty_name ?? t('people.otherPerson'),
            }),
            tone: 'danger',
            confirmLabel: t('common.withdraw'),
            onConfirm: () => onRetirar?.(pago.movement_id),
        });

    const actions = porConfirmar ? (
        <>
            <SharedCardButton
                tone="danger"
                icon="close"
                label={t('compartidos.reject')}
                loading={loadingKind === 'rechazar'}
                disabled={isLoading}
                onClick={() => respond('reject', onRechazar)}
            />
            <SharedCardButton
                tone="approve"
                icon="check"
                label={t('common.confirm')}
                loading={loadingKind === 'confirmar'}
                disabled={isLoading}
                onClick={() => respond('confirm', onConfirmar)}
            />
        </>
    ) : (
        onRetirar && (
            <SharedCardButton
                icon="undo"
                label={t('compartidos.withdrawPayment')}
                loading={isLoading}
                onClick={handleRetirar}
            />
        )
    );

    return (
        <SharedCard
            kind="pago"
            expenseType={pago.type}
            title={pago.gasto_name}
            status={<StatusBadge status={ExpenseStatus.PENDING_APPROVAL} />}
            date={pago.created_at}
            subtitle={
                <>
                    <Trans
                        i18nKey="shared.paymentOf"
                        values={{ amount: formatMoney(pago.amount, pago.currency_type) }}
                        components={{
                            amount: (
                                <span className="font-semibold text-zinc-700 dark:text-zinc-200" />
                            ),
                        }}
                    />
                    {pago.number_of_quotas > 0 &&
                        (pendingCount > 1
                            ? t('shared.oneOfPendingQuotas', { total: pendingCount })
                            : t('shared.quotaSuffix', {
                                  number: Math.min(
                                      pago.quota_number ?? (pago.payed_quotas ?? 0) + 1,
                                      pago.number_of_quotas,
                                  ),
                                  total: pago.number_of_quotas,
                              }))}
                </>
            }
            actions={actions}
        >
            {marcadoEnSesion && (
                <div className="flex items-start gap-2 rounded-md bg-primary/10 px-2.5 py-1.5 text-xs text-primary">
                    <Icon name="playlist_add_check" className="shrink-0 text-base" />
                    <span>
                        <span className="font-bold">
                            {t('compartidos.markedInYourSettlementSession')}
                        </span>{' '}
                        {t('compartidos.itSConfirmedWhenYouFinishThe')}
                    </span>
                </div>
            )}
        </SharedCard>
    );
}
