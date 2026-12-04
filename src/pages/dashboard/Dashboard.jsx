import ChartsModal from '@/components/modals/ChartsModal';
import { useCallback, useMemo, useState } from 'react';
import Icon from '@/components/Icon';
import StatCards from './components/StatCards';
import ActiveExpenses from './components/ActiveExpenses';
import ExpenseFiltersModal from '@/components/modals/ExpenseFiltersModal';
import DashboardExportCsvModal from './components/DashboardExportCsvModal';
import NewExpenseModal from '@/components/modals/Expenses/NewExpense/NewExpenseModal';
import { SettlementToggle, SettlementBar } from './components/SettlementBar';
import { useDashboardUI } from './hooks/use-dashboard-ui';
import { useDashboardData } from './hooks/use-dashboard-data';
import { useExchangeRates } from '@/hooks/use-exchange-rates';
import { useUIStore } from '@/store/use-ui-store';
import Loader from '@/components/Loader';
import useAuth from '@/store/use-auth-store';
import { salaryOf, summaryWithSalary } from '@/utils/salary';
import { expenseFacets } from '@/utils/expense-filters';
import { t } from '@/i18n';

export default function Dashboard() {
    const data = useDashboardData();
    const ui = useDashboardUI(data.groups, data.settleQuotas, data.postergarGasto, {
        entities: data.entities,
        sharedByEntity: data.sharedByEntity,
    });
    const { rates } = useExchangeRates();
    const balancesHidden = useUIStore((s) => s.balancesHidden);
    const toggleBalances = useUIStore((s) => s.toggleBalances);
    const { user } = useAuth();
    const salary = useMemo(() => salaryOf(user), [user]);
    const summaryByCurrency = useMemo(
        () => summaryWithSalary(data.summaryByCurrency, salary),
        [data.summaryByCurrency, salary],
    );

    const handleCreateExpense = async (payload) => {
        ui.setLoadingCreatingExpense(true);
        try {
            await data.crearGasto(payload);
            ui.setOpenNewExpense(false);
        } catch (err) {
            console.error('Error creando gasto:', err);
        } finally {
            ui.setLoadingCreatingExpense(false);
        }
    };

    const summary = ui.currency ? (summaryByCurrency?.[ui.currency] ?? null) : null;
    const allItems = useMemo(() => data.groups.flatMap((g) => g.items), [data.groups]);
    const postponedCount = useMemo(
        () => allItems.filter((it) => it.is_postponed).length,
        [allItems],
    );
    const [showCharts, setShowCharts] = useState(false);
    const [showExportCsv, setShowExportCsv] = useState(false);
    const closeExportCsv = useCallback(() => setShowExportCsv(false), []);

    if (data.loading) {
        return <Loader />;
    }

    return (
        <div className="flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-hidden">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-4">
                <div>
                    <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                        Dashboard
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                        {t('dashboard.aSummaryOfYourPersonalFinances')}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <SettlementToggle />
                    <button
                        onClick={() => setShowCharts(true)}
                        className="cursor-pointer shrink-0 flex items-center h-11 px-4 sm:px-5 rounded-lg border border-primary/60 text-primary font-bold hover:bg-primary/10 transition-colors"
                    >
                        <Icon name="bar_chart" className="mr-2" />
                        {t('common.viewCharts')}
                    </button>
                    <button
                        onClick={() => ui.setOpenNewExpense(true)}
                        className="cursor-pointer flex items-center justify-center h-11 px-4 sm:px-5 rounded-lg bg-primary text-background-dark font-bold w-full sm:w-auto"
                    >
                        <Icon name="add_circle" className="mr-2" />
                        {t('common.createExpenseDebt')}
                    </button>
                </div>
            </div>

            <SettlementBar totalItems={allItems.length} postponedItems={postponedCount} />

            <div className="lg:hidden mb-4">
                <StatCards
                    summary={summary}
                    currency={ui.currency}
                    summaryByCurrency={summaryByCurrency}
                    preferredCurrency={ui.preferredCurrency}
                    rates={rates}
                />
            </div>

            <div className="flex flex-col lg:flex-row lg:flex-1 gap-6 lg:min-h-0 lg:overflow-hidden">
                <div
                    className={`hidden lg:block relative shrink-0 overflow-hidden [interpolate-size:allow-keywords] transition-[width] duration-300 ease-in-out motion-reduce:transition-none ${
                        balancesHidden ? 'w-6' : 'w-max'
                    }`}
                >
                    <button
                        onClick={toggleBalances}
                        aria-label={t('dashboard.showBalances')}
                        title={t('dashboard.showBalances')}
                        tabIndex={balancesHidden ? 0 : -1}
                        className={`cursor-pointer absolute inset-y-0 left-0 z-10 flex items-start justify-center pt-2 w-6 text-slate-400 hover:text-primary transition-opacity duration-200 motion-reduce:transition-none ${
                            balancesHidden
                                ? 'opacity-100 delay-150'
                                : 'opacity-0 pointer-events-none'
                        }`}
                    >
                        <Icon name="chevron_right" />
                    </button>
                    <div
                        inert={balancesHidden}
                        aria-hidden={balancesHidden}
                        className={`flex flex-col gap-4 w-max min-w-52 h-full overflow-y-auto transition-opacity duration-200 motion-reduce:transition-none ${
                            balancesHidden ? 'opacity-0' : 'opacity-100 delay-100'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                {t('dashboard.balances')}
                            </p>
                            <button
                                onClick={toggleBalances}
                                aria-label={t('dashboard.hideBalances')}
                                title={t('dashboard.hideBalances')}
                                className="cursor-pointer text-slate-400 hover:text-primary transition-colors"
                            >
                                <Icon name="chevron_left" />
                            </button>
                        </div>
                        <StatCards
                            summary={summary}
                            currency={ui.currency}
                            summaryByCurrency={summaryByCurrency}
                            preferredCurrency={ui.preferredCurrency}
                            rates={rates}
                            vertical
                        />
                    </div>
                </div>

                <div className="flex-1 min-w-0 lg:overflow-hidden flex flex-col">
                    <ActiveExpenses
                        query={ui.query}
                        onQueryChange={ui.setQuery}
                        groups={data.groups}
                        filteredGroups={ui.filteredGroups}
                        currency={ui.currency}
                        activeFiltersCount={ui.activeFiltersCount}
                        onOpenFilters={() => ui.setOpenFilters(true)}
                        onOpenExport={() => setShowExportCsv(true)}
                        preferredCurrency={ui.preferredCurrency}
                        rates={rates}
                        settleModal={ui.settleModal}
                        loadingSettleIds={ui.loadingSettleIds}
                        onConfirmSettle={ui.onConfirmSettle}
                        onTogglePostpone={ui.requestTogglePostpone}
                        onToggleFavoriteGasto={data.favoritoGasto}
                        onToggleFavoriteEntity={data.favoritoEntidad}
                        busyKeys={data.busyKeys}
                        shared={data.shared}
                        sharedByEntity={data.sharedByEntity}
                        onSharedResolved={data.reloadSilently}
                    />
                </div>
            </div>

            {ui.openNewExpense && (
                <NewExpenseModal
                    onClose={() => ui.setOpenNewExpense(false)}
                    onSave={handleCreateExpense}
                    saving={ui.loadingCreatingExpense}
                />
            )}

            {ui.openFilters && (
                <ExpenseFiltersModal
                    facets={expenseFacets(allItems)}
                    filters={ui.filters}
                    onApply={ui.applyFilters}
                    onClose={ui.closeFilters}
                />
            )}

            {showExportCsv && (
                <DashboardExportCsvModal groups={ui.filteredGroups} onClose={closeExportCsv} />
            )}

            {showCharts && (
                <ChartsModal
                    gastos={allItems}
                    salary={salary}
                    onClose={() => setShowCharts(false)}
                />
            )}
        </div>
    );
}
