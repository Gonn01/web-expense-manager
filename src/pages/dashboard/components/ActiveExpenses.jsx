import Icon from '@/components/Icon';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useSettlementStore } from '@/store/use-settlement-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { buildDashboardWhatsAppText } from '@/utils/build-whats-app-text';
import { filteredCopyWarning, hiddenDashboardCount } from '../utils/copy-summary';
import SplitButton from './SplitButton';
import ExpenseFiltersButton from '@/components/ExpenseFiltersButton';
import ConfirmInstallmentPaymentModal from '@/components/modals/ConfirmPaymentModal/ConfirmPaymentModal';
import ActiveFinancialEntity from './ActiveFinancialEntity';

import { useNavigate } from 'react-router-dom';
import { t } from '@/i18n';

export default function ActiveExpenses({
    query,
    onQueryChange,
    groups,
    filteredGroups,
    currency,
    activeFiltersCount,
    onOpenFilters,
    onOpenExport,
    onCreateExpense,
    preferredCurrency,
    rates,
    settleModal,
    loadingSettleIds,
    onConfirmSettle,
    onTogglePostpone,
    onToggleFavoriteGasto,
    onToggleFavoriteEntity,
    busyKeys,
    shared,
    sharedByEntity,
    onSharedResolved,
}) {
    const navigate = useNavigate();
    const hasActiveExpenses = groups.some((g) => g.items.length > 0);

    const visibleEntities = filteredGroups.length;
    const visibleExpenses = filteredGroups.reduce((sum, g) => sum + g.items.length, 0);

    const settlementActive = useSettlementStore((s) => s.active);
    const checkedExpenses = useSettlementStore((s) => s.checkedExpenses);
    const isPaidInSession = (it) => settlementActive && Boolean(checkedExpenses[String(it.id)]);
    const { copied, copy: copyDashboard } = useCopyToClipboard(
        () =>
            buildDashboardWhatsAppText(
                filteredGroups,
                currency,
                preferredCurrency,
                rates,
                isPaidInSession,
            ),
        () => {
            const warning = filteredCopyWarning(hiddenDashboardCount(groups, filteredGroups));
            if (warning) useSnackbarStore.getState().show(warning, 'info', 'filter_alt');
        },
    );

    return (
        <div className="flex flex-col gap-4 rounded-xl border border-black/10 dark:border-white/10 p-3 sm:p-4 bg-white dark:bg-white/5 lg:min-h-0 flex-1">
            <div
                data-tour="entities"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
            >
                <div className="shrink-0">
                    <h3 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
                        {t('dashboard.entities')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t('settlement.entities', { count: visibleEntities })} ·{' '}
                        {t('entity.activeExpenses', { count: visibleExpenses })}
                    </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:flex-1 sm:max-w-3xl sm:justify-end">
                    <div className="relative flex-1 min-w-0">
                        <Icon
                            name="search"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            className="w-full h-10 rounded-lg border border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-700 py-2 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400"
                            placeholder={t('dashboard.searchExpenseEGPersonalLoan')}
                            type="text"
                            value={query}
                            onChange={(e) => onQueryChange?.(e.target.value)}
                        />
                    </div>
                    <ExpenseFiltersButton
                        activeCount={activeFiltersCount}
                        onClick={onOpenFilters}
                    />
                    <SplitButton
                        size="md"
                        onClick={copyDashboard}
                        disabled={visibleExpenses === 0}
                        title={t('dashboard.copyDashboard')}
                        menuLabel={t('dashboard.moreSummaryActions')}
                        items={[
                            {
                                key: 'excel',
                                icon: 'download',
                                label: t('export.exportAsExcel'),
                                onClick: onOpenExport,
                            },
                        ]}
                    >
                        <Icon name={copied ? 'check' : 'content_copy'} className="text-xl" />
                        <span className="hidden sm:inline">
                            {copied ? t('common.copied') : t('common.copy')}
                        </span>
                    </SplitButton>
                </div>
            </div>

            <div className="flex flex-col gap-3 lg:overflow-y-auto lg:pr-2 flex-1 lg:min-h-0">
                {filteredGroups.map((group) => (
                    <ActiveFinancialEntity
                        key={group.id}
                        group={group}
                        groups={groups}
                        currency={currency}
                        preferredCurrency={preferredCurrency}
                        rates={rates}
                        loadingIds={loadingSettleIds}
                        onOpenGroup={settleModal.openGroup}
                        onItemClick={(it) => navigate(`/app/gastos/${it.id}`)}
                        onSettleClick={(g, it) => settleModal.openItem(g, it)}
                        onTogglePostpone={onTogglePostpone}
                        onToggleFavoriteGasto={onToggleFavoriteGasto}
                        onToggleFavoriteEntity={onToggleFavoriteEntity}
                        busyKeys={busyKeys}
                        sharedPending={sharedByEntity?.get(String(group.id))}
                        shared={shared}
                        onSharedResolved={onSharedResolved}
                    />
                ))}

                {filteredGroups.length === 0 &&
                    (hasActiveExpenses ? (
                        <div className="text-center text-sm text-slate-500 dark:text-slate-400 py-8">
                            {t('dashboard.thereAreNoEntitiesWithActiveExpenses')}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 py-10 text-center">
                            <Icon
                                name="receipt_long"
                                className="text-5xl text-slate-400 dark:text-slate-500"
                            />
                            <p className="font-semibold text-slate-700 dark:text-slate-200">
                                {t('dashboard.noActiveExpensesYet')}
                            </p>
                            <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
                                {t('dashboard.createAnExpenseToStart')}
                            </p>
                            <button
                                type="button"
                                onClick={onCreateExpense}
                                className="cursor-pointer mt-2 flex items-center h-10 px-4 rounded-lg bg-primary text-background-dark font-bold"
                            >
                                <Icon name="add_circle" className="mr-2" />
                                {t('common.createExpenseDebt')}
                            </button>
                        </div>
                    ))}
            </div>

            <ConfirmInstallmentPaymentModal
                open={settleModal.modalOpen}
                entityName={settleModal.modalEntity}
                items={settleModal.modalItems}
                onCancel={() => settleModal.setModalOpen(false)}
                onConfirm={onConfirmSettle}
                loading={loadingSettleIds.size > 0}
            />
        </div>
    );
}
