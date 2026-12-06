import { isIncome } from '@/utils/expense-type';
import { t } from '@/i18n';

export default function IncomeExpenseBadge({ item }) {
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
