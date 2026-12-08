import { ChipTipoGasto } from '@/components/ChipTipoGasto';
import { formatMoney } from '@/utils/format-money';
import ProgressBar from '@/components/ProgressBar';
import CurrencyBadge from './CurrencyBadge';
import { t } from '@/i18n';
import { isVariableAmount } from '@/utils/paid-amount';

export default function SinglePaymentSection({ item, quotas = 1, paidAmount = null }) {
    const variable = isVariableAmount(item);
    const total = variable ? (paidAmount ?? item.amount_per_quota) : item.amount_per_quota * quotas;

    return (
        <div className="flex flex-col gap-4 rounded-lg border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 text-left text-slate-900 dark:text-white">
            <div className="flex items-start justify-between gap-4 ">
                <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold">{item.name}</p>

                    <div className="flex items-center gap-2 text-xs">
                        <ChipTipoGasto
                            tipo={item.type}
                            fijo={item.fixed_expense}
                            variable={item.variable_amount}
                        />
                        <CurrencyBadge currency={item.currency_type} />
                        {!item.fixed_expense && (
                            <span>
                                {item.payed_quotas}/{item.number_of_quotas}{' '}
                                {t('modals.installmentsPaid')}
                            </span>
                        )}
                    </div>
                </div>

                <div className="text-right">
                    <p className="font-medium">
                        {formatMoney(item.amount_per_quota, item.currency_type)}
                    </p>

                    {variable && <p className="text-xs text-slate-500">{t('common.estimated')}</p>}

                    {!item.fixed_expense && (
                        <p className="text-xs text-slate-500">
                            {t('payment.ofAmount', {
                                amount: formatMoney(item.amount, item.currency_type),
                            })}
                        </p>
                    )}
                </div>
            </div>

            {!item.fixed_expense && item.number_of_quotas > 0 && (
                <ProgressBar
                    progress={Math.min(100, (item.payed_quotas / item.number_of_quotas) * 100)}
                    previewProgress={Math.min(
                        100,
                        ((item.payed_quotas + quotas) / item.number_of_quotas) * 100,
                    )}
                    type={item.type}
                    fixed={false}
                    quotas={item.number_of_quotas}
                />
            )}

            <div className="rounded-lg border border-black/10 p-3 bg-white/60 dark:bg-background-dark/60">
                <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-500">
                        {t('payment.amountToPay', { currency: item.currency_type })}
                    </span>
                    <span className="text-lg font-bold">
                        {formatMoney(total, item.currency_type)}
                    </span>
                </div>
            </div>
        </div>
    );
}
