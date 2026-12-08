import Icon from '@/components/Icon';
import { formatMoney } from '@/utils/format-money';
import CurrencyBadge from './CurrencyBadge';
import { t } from '@/i18n';
import { isIncome } from '@/utils/expense-type';
import IncomeExpenseBadge from './IncomeExpenseBadge';
import PostponedSection from './PostponedSection';
import TypeSection from './TypeSection';

export default function MultiPaymentSection({
    items,
    removedItems = [],
    postponedItems = [],
    paidAmounts = {},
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
                        paidAmounts={paidAmounts}
                        totalLabel={t('modals.totalToPay')}
                        onRemove={onRemove}
                    />
                    <TypeSection
                        title={t('modals.incomesToCollect')}
                        tone="income"
                        items={incomeItems}
                        paidAmounts={paidAmounts}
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
                                    <IncomeExpenseBadge item={it} />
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
