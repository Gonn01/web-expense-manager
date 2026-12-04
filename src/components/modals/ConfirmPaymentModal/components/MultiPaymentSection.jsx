import Icon from '@/components/Icon';
import { formatMoney } from '@/utils/FormatMoney';
import { ExpenseType } from '@/utils/enums';
import CurrencyBadge from './CurrencyBadge';
import { t } from '@/i18n';

const isIncome = (it) => it.type === ExpenseType.INGRESO;

function totalsByCurrency(items) {
    return Array.from(
        items
            .reduce((map, it) => {
                const curr = it.currency_type;
                const amt = Number(it.amount_per_quota) || 0;
                map.set(curr, (map.get(curr) || 0) + amt);
                return map;
            }, new Map())
            .entries(),
    ).map(([currency, amount]) => ({ currency, amount }));
}

function TypeBadge({ item }) {
    const income = isIncome(item);
    return (
        <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
                income
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'bg-red-500/10 text-red-700 dark:text-red-400'
            }`}
        >
            {income ? t('common.income') : t('common.expense')}
        </span>
    );
}

function PostponedSection({ items }) {
    if (!items.length) return null;

    return (
        <div className="flex flex-col gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 p-3">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-300">
                <Icon name="schedule" className="text-base" />
                {t('modals.postponedSectionTitle')}
            </p>
            <p className="text-xs text-sky-700 dark:text-sky-300">
                {t('modals.postponedSectionNote')}
            </p>
            <ul className="flex flex-col gap-1 text-sm text-slate-600 dark:text-slate-300">
                {items.map((it) => (
                    <li
                        key={it.id}
                        className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5"
                    >
                        <CurrencyBadge currency={it.currency_type} muted />
                        <TypeBadge item={it} />
                        {it.name}
                        <span className="text-xs text-slate-500">
                            ({formatMoney(it.amount_per_quota, it.currency_type)})
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function TypeSection({ title, tone, items, totalLabel, onRemove }) {
    if (!items.length) return null;

    const totals = totalsByCurrency(items);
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
                                ({formatMoney(it.amount_per_quota, it.currency_type)})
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

export default function MultiPaymentSection({
    items,
    removedItems = [],
    postponedItems = [],
    onRemove,
    onRestore,
}) {
    const expenseItems = items.filter((it) => !isIncome(it));
    const incomeItems = items.filter(isIncome);

    return (
        <div className="flex flex-col gap-4 rounded-lg border border-slate-200 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t('modals.expensesAffected')}
            </p>

            {items.length === 0 ? (
                <p className="text-sm text-slate-400 ml-1">
                    {t('modals.noExpenseIsSelectedRestoreAtLeast')}
                </p>
            ) : (
                <>
                    <TypeSection
                        title={t('modals.expensesToPay')}
                        tone="expense"
                        items={expenseItems}
                        totalLabel={t('modals.totalToPay')}
                        onRemove={onRemove}
                    />
                    <TypeSection
                        title={t('modals.incomesToCollect')}
                        tone="income"
                        items={incomeItems}
                        totalLabel={t('modals.totalToCollect')}
                        onRemove={onRemove}
                    />
                </>
            )}

            <PostponedSection items={postponedItems} />

            {removedItems.length > 0 && (
                <div className="flex flex-col gap-1">
                    <p className="text-xs font-semibold text-slate-400">
                        {t('modals.removedFromThisPayment')}
                    </p>
                    <ul className="flex flex-col gap-1 text-sm text-slate-400">
                        {removedItems.map((it) => (
                            <li key={it.id} className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                                    <CurrencyBadge currency={it.currency_type} muted />
                                    <span className="line-through">{it.name}</span>
                                    <span className="text-xs text-slate-600 line-through">
                                        ({formatMoney(it.amount_per_quota, it.currency_type)})
                                    </span>
                                    <TypeBadge item={it} />
                                </span>
                                <button
                                    type="button"
                                    onClick={() => onRestore?.(it.id)}
                                    title={t('common.restore')}
                                    className="shrink-0 flex items-center gap-1 h-6 px-2 rounded-md text-xs font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                                >
                                    <Icon name="undo" className="text-sm" />
                                    {t('common.restore')}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
