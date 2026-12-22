import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
    fetchFinancialEntityById,
    fetchEntityExpenses,
    fetchEntityExpenseFirstPages,
    fetchEntityMovements,
    fetchDashboardData,
    createGasto,
    updateFinancialEntity,
    updateEntityMercadoPagoAlias,
    deleteFinancialEntity,
    vincularUsuarioEntidad,
    restaurarGasto as restaurarGastoApi,
    reanudarGasto as reanudarGastoApi,
    deleteGasto,
    settleQuota as settleQuotaApi,
} from '@/services/api';
import useAuth from '@/store/use-auth-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { UNLINKED_USER, useEntitiesStore } from '@/store/use-entities-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import { useParams } from 'react-router-dom';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { usePagedList } from '@/hooks/use-paged-list';
import { userRealtimeChannel } from '@/utils/realtime-channel';
import { useCompartidos } from '@/hooks/use-compartidos';
import { pendingResponsesForEntity } from '@/utils/pending-responses';
import { rangeToInstants } from '@/utils/date-range';
import { expenseFilterParams } from '@/utils/expense-filters';
import {
    EMPTY_ENTITY_COUNTS,
    entityExpenseState,
    moveEntityCount,
    placeInLoadedPage,
} from '../utils/entity-expense-tabs';
import { t } from '@/i18n';
import { ExpenseStatus } from '@/utils/enums';

export function useEntidadData({ tab, filters, query, logRange }) {
    const { id } = useParams();
    const { sessionId, user } = useAuth();

    const [entity, setEntity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [facets, setFacets] = useState(null);
    const shared = useCompartidos();
    const pendingResponses = pendingResponsesForEntity(shared, entity);

    const loadEntity = useCallback(
        async ({ silent = false } = {}) => {
            if (!sessionId) return;
            try {
                if (!silent) setLoading(true);
                const data = await fetchFinancialEntityById(id, sessionId);
                setEntity(data);
            } catch (err) {
                console.error('Error cargando entidad', err);
            } finally {
                if (!silent) setLoading(false);
            }
        },
        [id, sessionId],
    );

    useEffect(() => {
        loadEntity();
    }, [loadEntity]);

    const filterParams = useMemo(() => expenseFilterParams(filters, query), [filters, query]);

    const fetchPageOf = useCallback(
        (estado) => async (after) => {
            const page = await fetchEntityExpenses(
                id,
                { estado, after, filters: filterParams },
                sessionId,
            );
            return {
                items: page.items,
                next: page.next_after,
                meta: page.counts ? { counts: page.counts } : null,
            };
        },
        [id, sessionId, filterParams],
    );

    const fetchActivos = useMemo(() => fetchPageOf('activos'), [fetchPageOf]);
    const fetchFinalizados = useMemo(() => fetchPageOf('finalizados'), [fetchPageOf]);
    const fetchEliminados = useMemo(() => fetchPageOf('eliminados'), [fetchPageOf]);
    const fetchPausados = useMemo(() => fetchPageOf('pausados'), [fetchPageOf]);

    const listOptions = { enabled: false };
    const activosList = usePagedList(fetchActivos, listOptions);
    const finalizadosList = usePagedList(fetchFinalizados, listOptions);
    const eliminadosList = usePagedList(fetchEliminados, listOptions);
    const pausadosList = usePagedList(fetchPausados, listOptions);

    const [firstPagesLoading, setFirstPagesLoading] = useState(true);
    const firstPagesRequest = useRef(0);
    const replaceActivos = activosList.replace;
    const replaceFinalizados = finalizadosList.replace;
    const replaceEliminados = eliminadosList.replace;
    const replacePausados = pausadosList.replace;

    const loadFirstPages = useCallback(
        async ({ silent = false } = {}) => {
            if (!sessionId) return;
            const request = ++firstPagesRequest.current;
            if (!silent) setFirstPagesLoading(true);
            try {
                const data = await fetchEntityExpenseFirstPages(id, filterParams, sessionId);
                if (request !== firstPagesRequest.current) return;
                const meta = { counts: data.counts };
                const pageOf = (estado) => ({
                    items: data[estado]?.items ?? [],
                    next: data[estado]?.next_after ?? null,
                });
                replaceActivos({ ...pageOf('activos'), meta });
                replaceFinalizados(pageOf('finalizados'));
                replaceEliminados(pageOf('eliminados'));
                replacePausados(pageOf('pausados'));
                if (data.facets) setFacets(data.facets);
            } catch (err) {
                console.error('Error cargando los gastos de la entidad', err);
            } finally {
                if (request === firstPagesRequest.current) setFirstPagesLoading(false);
            }
        },
        [
            id,
            sessionId,
            filterParams,
            replaceActivos,
            replaceFinalizados,
            replaceEliminados,
            replacePausados,
        ],
    );

    useEffect(() => {
        loadFirstPages();
    }, [loadFirstPages]);

    const withFirstPagesLoading = (list) => ({
        ...list,
        loading: firstPagesLoading || list.loading,
    });
    const activos = withFirstPagesLoading(activosList);
    const finalizados = withFirstPagesLoading(finalizadosList);
    const eliminados = withFirstPagesLoading(eliminadosList);
    const pausados = withFirstPagesLoading(pausadosList);
    const expenses = { activos, finalizados, eliminados, pausados };
    const filteredCounts = activosList.meta?.counts ?? null;

    const logParams = useMemo(
        () => rangeToInstants(logRange.from, logRange.to),
        [logRange.from, logRange.to],
    );

    const fetchHistoryPage = useCallback(
        async (before) => {
            const page = await fetchEntityMovements(id, { before, ...logParams }, sessionId);
            return { items: page.items, next: page.next_before };
        },
        [id, sessionId, logParams],
    );

    const history = usePagedList(fetchHistoryPage, {
        enabled: Boolean(sessionId) && tab === 'log',
    });

    const reloadActivos = activosList.reload;
    const reloadFinalizados = finalizadosList.reload;
    const reloadEliminados = eliminadosList.reload;
    const reloadPausados = pausadosList.reload;
    const reloaders = useMemo(
        () => ({
            activos: reloadActivos,
            finalizados: reloadFinalizados,
            eliminados: reloadEliminados,
            pausados: reloadPausados,
        }),
        [reloadActivos, reloadFinalizados, reloadEliminados, reloadPausados],
    );
    const reloadExpenses = loadFirstPages;
    const reloadHistory = history.reload;
    const tabRef = useRef(tab);
    useEffect(() => {
        tabRef.current = tab;
    }, [tab]);

    const reloadSilently = useCallback(() => {
        loadEntity({ silent: true });
        reloadExpenses({ silent: true });
        if (tabRef.current === 'log') reloadHistory({ silent: true });
    }, [loadEntity, reloadExpenses, reloadHistory]);

    const pusherEvents = useMemo(
        () => ({
            'compartido.nuevo': reloadSilently,
            'compartido.aprobado': reloadSilently,
            'compartido.rechazado': reloadSilently,
            'compartido.descartado': reloadSilently,
            'compartido.desvinculado': reloadSilently,
            'compartido.retirado': reloadSilently,
            'entidad.eliminada': reloadSilently,
            'invitacion.aceptada': reloadSilently,
            'pago.pendiente': reloadSilently,
            'pago.confirmado': reloadSilently,
            'pago.rechazado': reloadSilently,
            'pago.retirado': reloadSilently,
            'pago.reversion_solicitada': reloadSilently,
            'pago.reversion_cancelada': reloadSilently,
            'pago.reversion_aceptada': reloadSilently,
            'pago.reversion_rechazada': reloadSilently,
            'edicion.solicitada': reloadSilently,
            'edicion.aprobada': reloadSilently,
            'edicion.rechazada': reloadSilently,
            'edicion.cancelada': reloadSilently,
        }),
        [reloadSilently],
    );

    usePusherChannel(userRealtimeChannel(user?.id), pusherEvents);

    const counts = entity?.counts ?? EMPTY_ENTITY_COUNTS;
    const stats = useMemo(
        () => ({ pending: entity?.gastos_pendientes?.length ?? 0 }),
        [entity?.gastos_pendientes],
    );

    const moveCounts = useCallback(
        (from, to) =>
            setEntity((prev) =>
                prev ? { ...prev, counts: moveEntityCount(prev.counts, from, to) } : prev,
            ),
        [],
    );

    const loadActiveExpenses = useCallback(async () => {
        const groups = await fetchDashboardData(sessionId, { entityId: id });
        return groups?.[0]?.gastos ?? [];
    }, [id, sessionId]);

    const crearGastoEntidad = useCallback(
        async (payload) => {
            const nuevo = await createGasto(payload, sessionId);
            if (nuevo.status === ExpenseStatus.PENDING_APPROVAL) {
                setEntity((prev) => ({
                    ...prev,
                    gastos_pendientes: [...(prev.gastos_pendientes ?? []), nuevo],
                }));
            } else {
                const estado = entityExpenseState(nuevo);
                moveCounts(null, estado);
                reloaders[estado]?.({ silent: true });
            }
            return nuevo;
        },
        [sessionId, moveCounts, reloaders],
    );

    const reloadHistoryIfOpen = useCallback(() => {
        if (tabRef.current === 'log') reloadHistory({ silent: true });
    }, [reloadHistory]);

    const actualizarEntidad = useCallback(
        async (newName) => {
            const data = await updateFinancialEntity(id, newName, sessionId);
            useEntitiesStore.getState().updateEntity(id, { name: data.name });
            setEntity((prev) => (prev ? { ...prev, name: data.name } : prev));
            reloadHistoryIfOpen();
        },
        [id, sessionId, reloadHistoryIfOpen],
    );

    const actualizarAliasMercadoPago = useCallback(
        async (alias) => {
            const data = await updateEntityMercadoPagoAlias(id, alias, sessionId);
            setEntity((prev) =>
                prev ? { ...prev, mercado_pago_alias: data.mercado_pago_alias ?? null } : prev,
            );
            reloadHistoryIfOpen();
        },
        [id, sessionId, reloadHistoryIfOpen],
    );

    const eliminarEntidad = useCallback(async () => {
        const deleted = await deleteFinancialEntity(id, sessionId);
        useSettlementStore.getState().applyUnmarked(deleted?.deleted_purchase_ids);
        useEntitiesStore.getState().removeEntity(id);
    }, [id, sessionId]);

    const updaters = useMemo(
        () => ({
            activos: activosList.update,
            finalizados: finalizadosList.update,
            eliminados: eliminadosList.update,
            pausados: pausadosList.update,
        }),
        [activosList.update, finalizadosList.update, eliminadosList.update, pausadosList.update],
    );

    const moveListItem = useCallback(
        (gasto, from, to) => {
            if (from === to) {
                updaters[from]?.((prev) => ({
                    ...prev,
                    items: prev.items.map((g) => (g.id === gasto.id ? { ...g, ...gasto } : g)),
                }));
                return;
            }
            updaters[from]?.((prev) => ({
                ...prev,
                items: prev.items.filter((g) => g.id !== gasto.id),
            }));
            updaters[to]?.((prev) => ({
                ...prev,
                items: placeInLoadedPage(prev.items, gasto, to, prev.next != null),
            }));
            updaters.activos((prev) => ({
                ...prev,
                meta: prev.meta && { counts: moveEntityCount(prev.meta.counts, from, to) },
            }));
        },
        [updaters],
    );

    const restaurarGasto = useCallback(
        async (gastoId) => {
            const restored = await restaurarGastoApi(gastoId, sessionId);
            const estado = entityExpenseState({ ...restored, deleted: false });
            moveListItem(
                { ...restored, id: restored?.id ?? gastoId, deleted: false },
                'eliminados',
                estado,
            );
            moveCounts('eliminados', estado);
        },
        [sessionId, moveListItem, moveCounts],
    );

    const reanudarGasto = useCallback(
        async (gastoId) => {
            const resumed = await reanudarGastoApi(gastoId, sessionId);
            if (resumed?.requested) {
                const request = { id: resumed.edit_request?.id, requested_by_me: true };
                moveListItem(
                    { id: gastoId, pending_resume_request: request },
                    'pausados',
                    'pausados',
                );
                reloadHistoryIfOpen();
                return resumed;
            }
            const gasto = {
                ...resumed,
                id: resumed?.id ?? gastoId,
                deleted: false,
                is_paused: false,
            };
            const estado = entityExpenseState(gasto);
            moveListItem(gasto, 'pausados', estado);
            moveCounts('pausados', estado);
            reloadHistoryIfOpen();
            return resumed;
        },
        [sessionId, moveListItem, moveCounts, reloadHistoryIfOpen],
    );

    const eliminarGastoPausado = useCallback(
        async (gasto) => {
            await deleteGasto(gasto.id, sessionId);
            moveListItem(
                { ...gasto, is_paused: false, can_restore: gasto.can_restore !== false },
                'pausados',
                'eliminados',
            );
            moveCounts('pausados', 'eliminados');
            reloadHistoryIfOpen();
        },
        [sessionId, moveListItem, moveCounts, reloadHistoryIfOpen],
    );

    const vincularUsuario = useCallback(
        async (email) => {
            const updated = await vincularUsuarioEntidad(id, email, sessionId);
            const link = {
                linked_user_id: updated.linked_user_id,
                linked_user_name: updated.linked_user_name,
                linked_user_email: updated.linked_user_email,
                pending_invitation: null,
            };
            useEntitiesStore.getState().updateEntity(id, link);
            setEntity((prev) => ({ ...prev, ...link }));
            reloadHistoryIfOpen();
        },
        [id, sessionId, reloadHistoryIfOpen],
    );

    const actualizarInvitacion = useCallback(
        (entityId, pendingInvitation) =>
            setEntity((prev) =>
                prev && String(prev.id) === String(entityId)
                    ? { ...prev, pending_invitation: pendingInvitation }
                    : prev,
            ),
        [],
    );

    const desvincularUsuario = useCallback(async () => {
        await useEntitiesStore.getState().unlinkUser(id, sessionId);
        setEntity((prev) => ({ ...prev, ...UNLINKED_USER }));
        reloadHistoryIfOpen();
    }, [id, sessionId, reloadHistoryIfOpen]);

    const settleQuota = useCallback(
        async (gasto, { comment = null, amount = null } = {}) => {
            try {
                const updated = await settleQuotaApi(gasto.id, sessionId, {
                    direct: true,
                    comment,
                    amount,
                });
                useSettlementStore.getState().applyUnmarked([gasto.id]);
                const estado = entityExpenseState(updated);
                moveListItem(updated, 'activos', estado);
                moveCounts('activos', estado);

                useSnackbarStore
                    .getState()
                    .show(
                        t('common.paymentRecordedInTheExpenseHistory'),
                        'success',
                        'check_circle',
                    );
            } catch (err) {
                console.error('Error registrando pago', err);
            }
        },
        [sessionId, moveListItem, moveCounts],
    );

    return {
        entity,
        counts,
        stats,
        loading,
        expenses,
        filteredCounts,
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
    };
}
