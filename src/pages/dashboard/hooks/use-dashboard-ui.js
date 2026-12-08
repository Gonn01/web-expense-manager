import { useCallback, useMemo, useState } from 'react';
import useAuth from '@/store/use-auth-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import { useDialogStore } from '@/store/use-dialog-store';
import { Currency } from '@/utils/enums';
import { EMPTY_EXPENSE_FILTERS, countActiveExpenseFilters } from '@/utils/expense-filters';
import {
    filterDashboardGroups,
    unmarkedItems,
    withEntitiesToRespond,
} from '../utils/dashboard-groups';
import { t } from '@/i18n';

const CURRENCY_VALUES = Object.values(Currency);

export function useDashboardUI(
    groups = [],
    settleQuotas,
    postergarGasto,
    { entities = [], sharedByEntity = null } = {},
) {
    const { user } = useAuth();

    const [filters, setFilters] = useState(EMPTY_EXPENSE_FILTERS);
    const [query, setQuery] = useState('');
    const [openNewExpense, setOpenNewExpense] = useState(false);
    const [loadingCreatingExpense, setLoadingCreatingExpense] = useState(false);
    const [openFilters, setOpenFilters] = useState(false);
    const [showCharts, setShowCharts] = useState(false);
    const [showExportExcel, setShowExportExcel] = useState(false);
    const closeExportExcel = useCallback(() => setShowExportExcel(false), []);
    const [loadingSettleIds, setLoadingPayIds] = useState(new Set());

    const settlementActive = useSettlementStore((s) => s.active);

    const preferredCurrency = (() => {
        const pref = user?.preferred_currency;
        return CURRENCY_VALUES.includes(pref) ? pref : Currency.ARS;
    })();

    const filteredGroups = useMemo(
        () =>
            filterDashboardGroups(withEntitiesToRespond(groups, entities, sharedByEntity), {
                ...filters,
                query,
                settlementActive,
                sharedByEntity,
            }),
        [groups, entities, sharedByEntity, filters, query, settlementActive],
    );

    const activeFiltersCount = countActiveExpenseFilters(filters);

    const closeFilters = useCallback(() => setOpenFilters(false), []);

    const applyFilters = useCallback((nextFilters) => {
        setFilters(nextFilters);
        setOpenFilters(false);
    }, []);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalEntity, setModalEntity] = useState('');
    const [modalItems, setModalItems] = useState([]);

    const openGroup = useCallback((group) => {
        const { active, checkedExpenses } = useSettlementStore.getState();
        const items = active ? unmarkedItems(group.items, checkedExpenses) : group.items;
        if (!items.length) return;
        setModalEntity(group.name);
        setModalItems(items);
        setModalOpen(true);
    }, []);

    const openItem = useCallback((group, item) => {
        setModalEntity(group.name);
        setModalItems([item]);
        setModalOpen(true);
    }, []);

    const settleModal = {
        modalOpen,
        modalItems,
        modalEntity,
        setModalOpen,
        openGroup,
        openItem,
    };

    async function onConfirmSettle(itemsOverride, { amount = null, amounts = {} } = {}) {
        const itemsToPay =
            Array.isArray(itemsOverride) && itemsOverride.length
                ? itemsOverride
                : settleModal.modalItems;
        const ids = itemsToPay.map((i) => i.id);
        setLoadingPayIds((prev) => new Set([...prev, ...ids]));

        try {
            await settleQuotas(itemsToPay, { amount, amounts });
        } finally {
            setLoadingPayIds(new Set());
            settleModal.setModalOpen(false);
        }
    }

    const requestTogglePostpone = useCallback(
        (gastoId, postponed) => {
            const gasto = groups.flatMap((g) => g.items).find((it) => it.id === gastoId);
            const nombre = gasto?.name ? `"${gasto.name}"` : t('dashboard.theExpense');
            const marcado = useSettlementStore.getState().isChecked?.(gastoId);

            return useDialogStore.getState().confirm({
                title: postponed
                    ? t('dashboard.postponeExpense')
                    : t('dashboard.reactivateExpense'),
                message: postponed
                    ? t('dashboard.postponeMessage', { name: nombre }) +
                      (marcado ? t('dashboard.postponeMarkedNote') : '')
                    : t('dashboard.reactivateMessage', { name: nombre }),
                tone: 'info',
                confirmLabel: postponed ? t('common.postpone') : t('common.reactivate'),
                onConfirm: () => postergarGasto(gastoId, postponed),
            });
        },
        [groups, postergarGasto],
    );

    return {
        showCharts,
        setShowCharts,
        showExportExcel,
        setShowExportExcel,
        closeExportExcel,
        requestTogglePostpone,
        currency: filters.currency,
        preferredCurrency,
        query,
        setQuery,
        openNewExpense,
        setOpenNewExpense,
        loadingCreatingExpense,
        setLoadingCreatingExpense,

        filters,
        filteredGroups,
        activeFiltersCount,
        openFilters,
        setOpenFilters,
        closeFilters,
        applyFilters,

        settleModal,
        loadingSettleIds,
        onConfirmSettle,
    };
}
