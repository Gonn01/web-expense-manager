import Icon from '@/components/Icon';
import ExpenseFiltersButton from '@/components/ExpenseFiltersButton';
import { t } from '@/i18n';

export default function ExpenseSearchBar({
    query,
    onQueryChange,
    activeFiltersCount,
    onOpenFilters,
    active,
    totalMatches,
    onClear,
}) {
    return (
        <div className="flex flex-col gap-2 mb-4">
            <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                    <Icon
                        name="search"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        className="w-full h-10 rounded-lg border border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-700 py-2 pl-10 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
                        placeholder={t('detalleEntidad.searchExpenseByName')}
                        aria-label={t('detalleEntidad.searchExpenseByName')}
                        type="text"
                        value={query}
                        onChange={(e) => onQueryChange(e.target.value)}
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => onQueryChange('')}
                            aria-label={t('detalleEntidad.clearSearch')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center size-7 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                        >
                            <Icon name="close" className="text-lg" />
                        </button>
                    )}
                </div>
                <ExpenseFiltersButton activeCount={activeFiltersCount} onClick={onOpenFilters} />
            </div>

            {active && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                    <Icon name="info" className="text-base text-primary" />
                    <span className="flex-1 min-w-0">
                        {t('detalleEntidad.searchScope', { count: totalMatches })}
                    </span>
                    <button
                        type="button"
                        onClick={onClear}
                        className="font-semibold text-emerald-700 dark:text-primary hover:underline cursor-pointer"
                    >
                        {t('common.clear')}
                    </button>
                </div>
            )}
        </div>
    );
}
