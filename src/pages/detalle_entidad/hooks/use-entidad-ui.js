import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EMPTY_EXPENSE_FILTERS, countActiveExpenseFilters } from '@/utils/expense-filters';
import { useDebouncedValue } from './use-debounced-value.js';
import { useEntityInvitation } from '@/hooks/use-entity-invitation';
import { useInvitationStore } from '@/store/use-invitation-store';
import { InviteChoice, isUnknownEmailError } from '@/utils/entity-invitation';
import { useEntidadData } from './use-entidad-data';

const EMPTY_RANGE = { from: '', to: '' };

export function useEntidadUI() {
    const navigate = useNavigate();

    const [tab, setTab] = useState('activos');
    const [restoringIds, setRestoringIds] = useState(new Set());
    const [filters, setFilters] = useState(EMPTY_EXPENSE_FILTERS);
    const [query, setQuery] = useState('');
    const [logRange, setLogRange] = useState(EMPTY_RANGE);
    const [openFilters, setOpenFilters] = useState(false);
    const [chartGastos, setChartGastos] = useState(null);
    const [linkDialog, setLinkDialog] = useState(null);
    const searchQuery = useDebouncedValue(query);

    const {
        entity,
        counts,
        stats,
        loading,
        expenses,
        history,
        facets,
        loadActiveExpenses,
        crearGastoEntidad,
        actualizarEntidad,
        actualizarAliasMercadoPago,
        eliminarEntidad,
        vincularUsuario,
        desvincularUsuario,
        actualizarInvitacion,
        settleQuota,
        restaurarGasto,
        reanudarGasto,
        eliminarGastoPausado,
        shared,
        pendingResponses,
        reloadSilently,
    } = useEntidadData({ tab, filters, query: searchQuery, logRange });

    const invitation = useEntityInvitation(actualizarInvitacion);

    const closeFilters = useCallback(() => setOpenFilters(false), []);

    const clearSearch = useCallback(() => {
        setQuery('');
        setFilters(EMPTY_EXPENSE_FILTERS);
    }, []);

    const applyFilters = useCallback((nextFilters) => {
        setFilters(nextFilters);
        setOpenFilters(false);
    }, []);

    const onRestaurarGasto = useCallback(
        async (gastoId) => {
            setRestoringIds((prev) => new Set([...prev, gastoId]));
            try {
                await restaurarGasto(gastoId);
            } finally {
                setRestoringIds((prev) => {
                    const nextSet = new Set(prev);
                    nextSet.delete(gastoId);
                    return nextSet;
                });
            }
        },
        [restaurarGasto],
    );
    const [openNewExpense, setOpenNewExpense] = useState(false);
    const [openEditEntity, setOpenEditEntity] = useState(false);
    const [loadingCreatingExpense, setLoadingCreatingExpense] = useState(false);
    const [loadingUpdatingEntity, setLoadingUpdatingEntity] = useState(false);
    const [loadingVincular, setLoadingVincular] = useState(false);
    const [openMercadoPagoAlias, setOpenMercadoPagoAlias] = useState(false);
    const [savingMercadoPagoAlias, setSavingMercadoPagoAlias] = useState(false);

    const [settleModalOpen, setSettleModalOpen] = useState(false);
    const [settleModalItem, setPayModalItem] = useState(null);
    const [loadingSettleIds, setLoadingPayIds] = useState(new Set());

    function openSettleModal(gasto) {
        setPayModalItem(gasto);
        setSettleModalOpen(true);
    }

    async function onConfirmSettle(_items, { comment = null, amount = null } = {}) {
        if (!settleModalItem) return;
        setLoadingPayIds((prev) => new Set([...prev, settleModalItem.id]));

        try {
            await settleQuota(settleModalItem, { comment, amount });
        } finally {
            setLoadingPayIds((prev) => {
                const next = new Set(prev);
                next.delete(settleModalItem.id);
                return next;
            });
            setSettleModalOpen(false);
            setPayModalItem(null);
        }
    }

    async function onCreateExpense(payload) {
        setLoadingCreatingExpense(true);
        try {
            await crearGastoEntidad(payload);
            setOpenNewExpense(false);
        } catch (err) {
            console.error('Error creando gasto', err);
        } finally {
            setLoadingCreatingExpense(false);
        }
    }

    async function onUpdateEntity(newName) {
        setLoadingUpdatingEntity(true);
        try {
            await actualizarEntidad(newName);
            setOpenEditEntity(false);
        } finally {
            setLoadingUpdatingEntity(false);
        }
    }

    async function onSaveMercadoPagoAlias(alias) {
        setSavingMercadoPagoAlias(true);
        try {
            await actualizarAliasMercadoPago(alias);
            setOpenMercadoPagoAlias(false);
        } catch (err) {
            console.error('Error guardando alias de Mercado Pago', err);
        } finally {
            setSavingMercadoPagoAlias(false);
        }
    }

    async function onDeleteEntity() {
        await eliminarEntidad();
        navigate('/app/entidades');
    }

    async function onVincular(email) {
        setLoadingVincular(true);
        try {
            await vincularUsuario(email);
            return null;
        } catch (err) {
            if (!isUnknownEmailError(err)) throw err;
            const choice = await useInvitationStore.getState().ask({ email, allowCreate: false });
            if (choice !== InviteChoice.INVITE) return { keepOpen: true };
            const result = await invitation.invite(entity.id, email);
            return result ? null : { keepOpen: true };
        } finally {
            setLoadingVincular(false);
        }
    }

    async function onDesvincular() {
        setLoadingVincular(true);
        try {
            await desvincularUsuario();
        } finally {
            setLoadingVincular(false);
        }
    }

    return {
        entity,
        counts,
        stats,
        loading,
        expenses,
        history,
        facets,
        loadActiveExpenses,

        tab,
        setTab,

        logRange,
        setLogRange,

        filters,
        query,
        searchQuery,
        setQuery,
        clearSearch,
        activeFiltersCount: countActiveExpenseFilters(filters),
        openFilters,
        setOpenFilters,
        closeFilters,
        applyFilters,

        openNewExpense,
        setOpenNewExpense,
        openEditEntity,
        setOpenEditEntity,

        onCreateExpense,
        loadingCreatingExpense,

        onUpdateEntity,
        loadingUpdatingEntity,

        openMercadoPagoAlias,
        setOpenMercadoPagoAlias,
        onSaveMercadoPagoAlias,
        savingMercadoPagoAlias,

        onVincular,
        onDesvincular,
        loadingVincular,
        invitation,

        onDeleteEntity,

        settleModalOpen,
        settleModalItem,
        openSettleModal,
        onConfirmSettle,
        setSettleModalOpen,
        loadingSettleIds,

        onRestaurarGasto,
        restoringIds,
        reanudarGasto,
        eliminarGastoPausado,

        shared,
        pendingResponses,
        reloadSilently,

        chartGastos,
        setChartGastos,
        linkDialog,
        setLinkDialog,

        navigate,
    };
}
