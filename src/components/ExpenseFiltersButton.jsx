import Icon from '@/components/Icon';
import { t } from '@/i18n';

export default function ExpenseFiltersButton({ activeCount, onClick }) {
    const active = activeCount > 0;

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={
                active
                    ? t('dashboard.filtersActive', { count: activeCount })
                    : t('dashboard.filters')
            }
            className={`cursor-pointer shrink-0 flex items-center gap-2 h-10 px-3 rounded-lg border text-sm font-bold transition-colors ${
                active
                    ? 'border-primary bg-primary/15 text-slate-900 dark:text-white'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
        >
            <Icon name="filter_alt" />
            <span className="hidden sm:inline">{t('dashboard.filters')}</span>
            {active && (
                <span className="flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-primary text-[#111714] text-xs font-bold">
                    {activeCount}
                </span>
            )}
        </button>
    );
}
