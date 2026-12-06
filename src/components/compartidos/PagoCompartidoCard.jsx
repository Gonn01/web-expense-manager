import Icon from '@/components/Icon';
import { ChipTipoGasto } from '@/components/ChipTipoGasto';
import { formatMoney } from '@/utils/format-money';
import { useDialogStore } from '@/store/use-dialog-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import TypeBadge from './TypeBadge';
import { getIntlLocale } from '@/i18n';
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

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <TypeBadge type="pago" />
                        {pago.type && <ChipTipoGasto tipo={pago.type} />}
                    </div>
                    <p className="font-semibold dark:text-white truncate">{pago.gasto_name}</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        <Trans
                            i18nKey="shared.paymentOf"
                            values={{ amount: formatMoney(pago.amount, pago.currency_type) }}
                            components={{
                                amount: (
                                    <span className="font-medium text-zinc-700 dark:text-zinc-200" />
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
                    </p>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-bold px-2 py-1">
                    <Icon name="hourglass_empty" className="text-sm" />
                    {t('common.pending')}
                </span>
            </div>

            {marcadoEnSesion && (
                <div className="flex items-start gap-2 rounded-lg bg-primary/10 text-primary px-3 py-2 text-xs">
                    <Icon name="playlist_add_check" className="text-base shrink-0" />
                    <span>
                        <span className="font-bold">
                            {t('compartidos.markedInYourSettlementSession')}
                        </span>{' '}
                        {t('compartidos.itSConfirmedWhenYouFinishThe')}
                    </span>
                </div>
            )}

            <p className="text-xs text-zinc-400 dark:text-zinc-600">
                {new Date(pago.created_at).toLocaleDateString(getIntlLocale(), {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                })}
            </p>

            {porConfirmar && (
                <div className="flex gap-2 pt-1">
                    <button
                        disabled={isLoading}
                        onClick={() => respond('confirm', onConfirmar)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium disabled:opacity-50"
                    >
                        {loadingKind === 'confirmar' ? (
                            <Icon name="progress_activity" className="animate-spin text-sm" />
                        ) : (
                            <>
                                <Icon name="check" className="text-sm" /> {t('common.confirm')}
                            </>
                        )}
                    </button>
                    <button
                        disabled={isLoading}
                        onClick={() => respond('reject', onRechazar)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400 text-sm font-medium disabled:opacity-50"
                    >
                        {loadingKind === 'rechazar' ? (
                            <Icon name="progress_activity" className="animate-spin text-sm" />
                        ) : (
                            <>
                                <Icon name="close" className="text-sm" /> {t('compartidos.reject')}
                            </>
                        )}
                    </button>
                </div>
            )}

            {!porConfirmar && onRetirar && (
                <button
                    disabled={isLoading}
                    onClick={handleRetirar}
                    className="flex items-center justify-center gap-1 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/5 text-sm font-medium disabled:opacity-50"
                >
                    {isLoading ? (
                        <Icon name="progress_activity" className="animate-spin text-sm" />
                    ) : (
                        <>
                            <Icon name="undo" className="text-sm" />{' '}
                            {t('compartidos.withdrawPayment')}
                        </>
                    )}
                </button>
            )}
        </div>
    );
}
