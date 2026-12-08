import { isIncome } from '@/utils/expense-type';
import { t } from '@/i18n';

export default function IncomeExpenseBadge({ item }) {
    const income = isIncome(item);
    return (
        <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                income
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'bg-red-500/10 text-red-700 dark:text-red-400'
            }`}
        >
            {income ? t('common.income') : t('common.expense')}
        </span>
    );
}
