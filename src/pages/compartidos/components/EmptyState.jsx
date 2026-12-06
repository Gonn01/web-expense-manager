import Icon from '@/components/Icon';
import { t } from '@/i18n';

export default function EmptyState({ onNewExpense }) {
    return (
        <div className="flex flex-col items-center text-center gap-3 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-10">
            <Icon name="group" className="text-4xl text-zinc-400 dark:text-zinc-500" />
            <p className="text-lg font-bold text-zinc-800 dark:text-white">
                {t('compartidos.youHaveNoPendingSharedExpenses')}
            </p>
            <p className="max-w-md text-sm text-zinc-500 dark:text-zinc-400">
                {t('compartidos.toShareAnExpenseWithSomeoneLink')}
            </p>
            <button
                onClick={onNewExpense}
                className="cursor-pointer mt-2 flex items-center h-11 px-5 rounded-lg bg-primary text-background-dark font-bold"
            >
                <Icon name="add_circle" className="mr-2" />
                {t('common.createExpenseDebt')}
            </button>
        </div>
    );
}
