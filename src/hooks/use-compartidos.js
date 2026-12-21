import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    fetchCompartidos,
    aprobarCompartido,
    rechazarCompartido,
    reintentarCompartido,
    descartarCompartido,
    retirarCompartido,
    confirmarPago as confirmarPagoApi,
    rechazarPago as rechazarPagoApi,
    retirarPago as retirarPagoApi,
    aceptarReversion as aceptarReversionApi,
    rechazarReversion as rechazarReversionApi,
    cancelarReversion as cancelarReversionApi,
    aprobarEdicionCompartida,
    rechazarEdicionCompartida,
    cancelarEdicionCompartida,
    createGasto,
} from '@/services/api';
import useAuth from '@/store/use-auth-store';
import { useCompartidosStore } from '@/store/use-compartidos-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import { useNotificacionesStore } from '@/store/use-notificaciones-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import { beginScreenRequest, hasScreenCache, useCachedState } from '@/store/use-screen-cache-store';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { userRealtimeChannel } from '@/utils/realtime-channel';
import { isPauseRequest } from '@/utils/expense-pause';
import { DeleteAnswer } from '@/utils/notifications';
import {
    CompartidoAction,
    applyCompartidoAction,
    compartidosCounters,
    needsRevalidation,
} from '@/utils/compartidos-actions';
import { t } from '@/i18n';

const CACHE_KEY = 'compartidos';
const EMPTY_GROUP = { porConfirmar: [], esperando: [] };
const EMPTY_DATA = {
    compartidos: { recibidos: [], emitidos: [] },
    pagos: EMPTY_GROUP,
    reversiones: EMPTY_GROUP,
    ediciones: EMPTY_GROUP,
    bajas: [],
};

export function useCompartidos() {
    const { sessionId, user } = useAuth();
    const { setPendingCount, setPendingPaymentsCount } = useCompartidosStore();

    const [data, setData, cached] = useCachedState(CACHE_KEY, EMPTY_DATA);
    const { compartidos, pagos, reversiones, ediciones, bajas } = data;
    const [loading, setLoading] = useState(!cached);
    const [loadingActions, setLoadingActions] = useState([]);

    const startAction = useCallback((id, kind) => {
        const action = { id, kind };
        setLoadingActions((prev) => [...prev, action]);
        return () => setLoadingActions((prev) => prev.filter((a) => a !== action));
    }, []);

    const publishCounters = useCallback(
        (state) => {
            const counters = compartidosCounters(state);
            setPendingCount(counters.gastos);
            setPendingPaymentsCount(counters.pagos);
        },
        [setPendingCount, setPendingPaymentsCount],
    );

    const load = useCallback(
        async ({ silent = false } = {}) => {
            if (!sessionId) return;
            const isLatest = beginScreenRequest(CACHE_KEY);
            try {
                if (!silent && !hasScreenCache(CACHE_KEY)) setLoading(true);
                const response = await fetchCompartidos(sessionId);
                if (!isLatest()) return;
                const next = {
                    compartidos: {
                        recibidos: response.recibidos ?? [],
                        emitidos: response.emitidos ?? [],
                    },
                    pagos: response.pagos ?? EMPTY_GROUP,
                    reversiones: response.reversiones ?? EMPTY_GROUP,
                    ediciones: response.ediciones ?? EMPTY_GROUP,
                    bajas: response.bajas ?? [],
                };
                setData(next);
                publishCounters(next);
            } catch (err) {
                console.error('Error cargando compartidos', err);
            } finally {
                if (isLatest()) setLoading(false);
            }
        },
        [sessionId, publishCounters, setData],
    );

    const applyLocal = useCallback(
        (kind, id) => {
            let revalidate = true;
            setData((prev) => {
                revalidate = needsRevalidation(prev, kind, id);
                const next = applyCompartidoAction(prev, kind, id);
                publishCounters(next);
                return next;
            });
            if (revalidate) load({ silent: true });
        },
        [load, publishCounters, setData],
    );

    useEffect(() => {
        load();
    }, [load]);

    const pusherEvents = useMemo(() => {
        const reloadSilently = () => load({ silent: true });
        return {
            'compartido.nuevo': reloadSilently,
            'compartido.aprobado': reloadSilently,
            'compartido.rechazado': reloadSilently,
            'compartido.descartado': reloadSilently,
            'compartido.desvinculado': reloadSilently,
            'compartido.retirado': reloadSilently,
            'compartido.editado': reloadSilently,
            'entidad.eliminada': reloadSilently,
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
        };
    }, [load]);

    usePusherChannel(userRealtimeChannel(user?.id), pusherEvents);

    const aprobar = useCallback(
        async (gastoId, financialEntityId, newEntityName) => {
            const finishAction = startAction(`gasto-${gastoId}`, 'aprobar');
            try {
                const approved = await aprobarCompartido(
                    gastoId,
                    {
                        financial_entity_id: financialEntityId ?? null,
                        new_entity_name: newEntityName ?? null,
                    },
                    sessionId,
                );
                const entityId = approved?.financial_entity_id;
                const gasto = compartidos.recibidos.find((r) => r.id === gastoId);
                const senderLink = {
                    linked_user_id: gasto?.sender_id ?? null,
                    linked_user_name: gasto?.sender_name ?? null,
                    linked_user_email: gasto?.sender_email ?? null,
                };
                const { entities, getEntityById, addEntity, updateEntity } =
                    useEntitiesStore.getState();
                const existing = entityId ? getEntityById(entityId) : null;
                if (newEntityName && entityId && !existing) {
                    addEntity({
                        id: entityId,
                        name: newEntityName,
                        is_favorite: false,
                        ...senderLink,
                        cantidad: 1,
                        pending_count: 0,
                    });
                } else if (
                    existing &&
                    !existing.linked_user_id &&
                    senderLink.linked_user_id != null &&
                    !entities.some(
                        (e) => String(e.linked_user_id) === String(senderLink.linked_user_id),
                    )
                ) {
                    updateEntity(entityId, senderLink);
                }
                applyLocal(CompartidoAction.APROBAR, gastoId);
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal, compartidos.recibidos],
    );

    const rechazar = useCallback(
        async (gastoId) => {
            const finishAction = startAction(`gasto-${gastoId}`, 'rechazar');
            try {
                await rechazarCompartido(gastoId, sessionId);
                applyLocal(CompartidoAction.RECHAZAR, gastoId);
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal],
    );

    const reintentar = useCallback(
        async (gastoId) => {
            const finishAction = startAction(`gasto-${gastoId}`, 'reintentar');
            try {
                await reintentarCompartido(gastoId, sessionId);
                applyLocal(CompartidoAction.REINTENTAR, gastoId);
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal],
    );

    const descartar = useCallback(
        async (gastoId) => {
            const finishAction = startAction(`gasto-${gastoId}`, 'descartar');
            try {
                await descartarCompartido(gastoId, sessionId);
                useSnackbarStore.getState().show(t('compartidos.expenseDiscarded'), 'success');
                applyLocal(CompartidoAction.DESCARTAR, gastoId);
                return true;
            } catch (err) {
                console.error('Error descartando gasto', err);
                return false;
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal],
    );

    const retirar = useCallback(
        async (gastoId) => {
            const finishAction = startAction(`gasto-${gastoId}`, 'retirar');
            try {
                await retirarCompartido(gastoId, sessionId);
                useSettlementStore.getState().applyUnmarked([gastoId]);
                useSnackbarStore.getState().show(t('compartidos.expenseWithdrawn'), 'success');
                applyLocal(CompartidoAction.RETIRAR, gastoId);
            } catch (err) {
                console.error('Error retirando gasto', err);
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal],
    );

    const responderPago = useCallback(
        async (movementId, kind, action, apiCall, successMessage) => {
            const finishAction = startAction(`movement-${movementId}`, kind);
            try {
                await apiCall(movementId, sessionId);
                applyLocal(action, movementId);
                useSnackbarStore.getState().show(successMessage, 'success');
                useSettlementStore.getState().loadSession();
            } catch (err) {
                console.error(successMessage, err);
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal],
    );

    const confirmarPago = useCallback(
        (movementId) =>
            responderPago(
                movementId,
                'confirmar',
                CompartidoAction.CONFIRMAR_PAGO,
                confirmarPagoApi,
                t('compartidos.paymentConfirmed'),
            ),
        [responderPago],
    );

    const rechazarPago = useCallback(
        (movementId) =>
            responderPago(
                movementId,
                'rechazar',
                CompartidoAction.RECHAZAR_PAGO,
                rechazarPagoApi,
                t('common.paymentRejected'),
            ),
        [responderPago],
    );

    const runPagoAction = useCallback(
        async (movementId, kind, action, apiCall, successMessage) => {
            const finishAction = startAction(`movement-${movementId}`, kind);
            try {
                await apiCall(movementId, sessionId);
                applyLocal(action, movementId);
                useSnackbarStore.getState().show(successMessage, 'success');
            } catch (err) {
                console.error(successMessage, err);
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal],
    );

    const retirarPago = useCallback(
        (movementId) =>
            runPagoAction(
                movementId,
                'retirar',
                CompartidoAction.RETIRAR_PAGO,
                retirarPagoApi,
                t('common.paymentWithdrawn'),
            ),
        [runPagoAction],
    );

    const aceptarReversion = useCallback(
        (movementId) =>
            runPagoAction(
                movementId,
                'aceptar',
                CompartidoAction.ACEPTAR_REVERSION,
                aceptarReversionApi,
                t('common.paymentReverted'),
            ),
        [runPagoAction],
    );

    const rechazarReversion = useCallback(
        (movementId) =>
            runPagoAction(
                movementId,
                'rechazar',
                CompartidoAction.RECHAZAR_REVERSION,
                rechazarReversionApi,
                t('common.reversalRejected'),
            ),
        [runPagoAction],
    );

    const cancelarReversion = useCallback(
        (movementId) =>
            runPagoAction(
                movementId,
                'cancelar',
                CompartidoAction.CANCELAR_REVERSION,
                cancelarReversionApi,
                t('compartidos.reversalRequestCancelled'),
            ),
        [runPagoAction],
    );

    const responderBaja = useCallback(
        async (baja, eliminar) => {
            const finishAction = startAction(
                `baja-${baja.id}`,
                eliminar ? 'eliminar' : 'conservar',
            );
            try {
                const answered = await useNotificacionesStore
                    .getState()
                    .answerDeleteOffer(baja.id, eliminar, sessionId);
                applyLocal(CompartidoAction.RESPONDER_BAJA, baja.id);
                if (answered?.data?.deleteAnswer !== DeleteAnswer.DELETED) return;
                const esEntidad = baja.event === 'entidad.eliminada';
                if (esEntidad) useEntitiesStore.getState().loadEntities(sessionId);
                const settlement = useSettlementStore.getState();
                if (settlement.active) settlement.loadSession();
                useSnackbarStore
                    .getState()
                    .show(
                        t(
                            esEntidad
                                ? 'notifications.deleteEntityDone'
                                : 'notifications.deleteTooDone',
                        ),
                        'success',
                    );
            } catch (err) {
                console.error('Error respondiendo la baja', err);
                load({ silent: true });
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal, load],
    );

    const runEdicionAction = useCallback(
        async (editId, kind, action, apiCall, successMessage) => {
            const finishAction = startAction(`edicion-${editId}`, kind);
            try {
                await apiCall(editId, sessionId);
                applyLocal(action, editId);
                useSnackbarStore.getState().show(successMessage, 'success');
                return true;
            } catch (err) {
                console.error(successMessage, err);
                return false;
            } finally {
                finishAction();
            }
        },
        [sessionId, startAction, applyLocal],
    );

    const aprobarEdicion = useCallback(
        async (editId) => {
            const edicion = ediciones.porConfirmar.find((e) => String(e.id) === String(editId));
            const changes = edicion?.changes;
            const approved = await runEdicionAction(
                editId,
                'aprobar',
                CompartidoAction.APROBAR_EDICION,
                aprobarEdicionCompartida,
                isPauseRequest(changes)
                    ? t(changes.paused ? 'common.expensePaused' : 'common.expenseResumed')
                    : t('common.editApproved'),
            );
            if (approved && changes?.paused === true && edicion?.gasto_id != null) {
                useSettlementStore.getState().applyUnmarked([edicion.gasto_id]);
            }
            return approved;
        },
        [runEdicionAction, ediciones.porConfirmar],
    );

    const rechazarEdicion = useCallback(
        (editId) =>
            runEdicionAction(
                editId,
                'rechazar',
                CompartidoAction.RECHAZAR_EDICION,
                rechazarEdicionCompartida,
                t('common.editRejected'),
            ),
        [runEdicionAction],
    );

    const cancelarEdicion = useCallback(
        (editId) =>
            runEdicionAction(
                editId,
                'cancelar',
                CompartidoAction.CANCELAR_EDICION,
                cancelarEdicionCompartida,
                t('compartidos.editRequestCancelled'),
            ),
        [runEdicionAction],
    );

    const crearGasto = useCallback(
        async (payload) => {
            await createGasto(payload, sessionId);
            await load({ silent: true });
        },
        [sessionId, load],
    );

    return {
        compartidos,
        pagos,
        reversiones,
        ediciones,
        bajas,
        responderBaja,
        aprobarEdicion,
        rechazarEdicion,
        cancelarEdicion,
        loading,
        loadingActions,
        aprobar,
        rechazar,
        reintentar,
        descartar,
        retirar,
        confirmarPago,
        rechazarPago,
        retirarPago,
        aceptarReversion,
        rechazarReversion,
        cancelarReversion,
        crearGasto,
        recargar: () => load({ silent: true }),
    };
}
