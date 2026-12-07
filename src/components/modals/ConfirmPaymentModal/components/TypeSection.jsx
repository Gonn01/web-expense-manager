import Icon from '@/components/Icon';
import { formatMoney } from '@/utils/format-money';
import CurrencyBadge from './CurrencyBadge';
import { t } from '@/i18n';
import { isVariableAmount } from '@/utils/paid-amount';

function amountToPay(item, paidAmounts) {
    return paidAmounts[item.id] ?? item.amount_per_quota;
}

function totalsByCurrency(items, paidAmounts) {
    return Array.from(
        items
            .reduce((map, it) => {
                const curr = it.currency_type;
                const amt = Number(amountToPay(it, paidAmounts)) || 0;
                map.set(curr, (map.get(curr) || 0) + amt);
                return map;
            }, new Map())
            .entries(),
    ).map(([currency, amount]) => ({ currency, amount }));
}

export default function TypeSection({
    title,
    tone,
    items,
    totalLabel,
    onRemove,
    paidAmounts = {},
}) {
    if (!items.length) return null;

    const totals = totalsByCurrency(items, paidAmounts);
    const toneClass =
        tone === 'income'
            ? 'text-emerald-700 dark:text-emerald-400'
            : 'text-red-700 dark:text-red-400';

    return (
        <div className="flex flex-col gap-2">
            <p className={`flex items-center gap-1.5 text-sm font-semibold ${toneClass}`}>
                <Icon
                    name={tone === 'income' ? 'south_west' : 'north_east'}
                    className="text-base"
                />
                {title}
            </p>

            <ul className="flex flex-col gap-1 text-sm text-slate-900 dark:text-white">
                {items.map((it) => (
                    <li key={it.id} className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                            <CurrencyBadge currency={it.currency_type} />
                            {it.name}
                            <span className="text-xs text-slate-500">
                                ({formatMoney(amountToPay(it, paidAmounts), it.currency_type)}
                                {isVariableAmount(it) && paidAmounts[it.id] == null
                                    ? ` · ${t('common.estimated')}`
                                    : ''}
                                )
                            </span>
                        </span>
                        <button
                            type="button"
                            onClick={() => onRemove?.(it.id)}
                            title={t('modals.removeFromThisPayment')}
                            className="shrink-0 flex items-center justify-center h-6 w-6 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                            <Icon name="close" className="text-base" />
                        </button>
                    </li>
                ))}
            </ul>

            <div className="flex flex-col gap-1 border-t border-slate-200 dark:border-white/10 pt-2">
                {totals.map((row) => (
                    <div
                        key={row.currency}
                        className="flex items-baseline justify-between gap-2 text-slate-900 dark:text-white"
                    >
                        <span className="text-xs">
                            {totalLabel} · {t('payment.inCurrency', { currency: row.currency })}
                        </span>
                        <span className="text-base font-bold">
                            {formatMoney(row.amount, row.currency)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
