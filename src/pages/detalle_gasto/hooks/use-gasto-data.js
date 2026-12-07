import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAuth from '@/store/use-auth-store';
import {
    settleQuota as settleQuotaApi,
    revertirPago as revertirPagoApi,
    cancelarReversion as cancelarReversionApi,
    fetchGastoById,
    fetchGastoMovements,
    updateGasto,
    deleteGasto,
    pausarGasto,
    compartirGasto,
    solicitarEdicionCompartida,
    cancelarEdicionCompartida,
} from '@/services/api';
import { sharedEditChanges } from '@/utils/shared-edit';
import { pendingResponsesForGasto } from '@/utils/pending-responses';
import { useCompartidos } from '@/hooks/use-compartidos';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { usePagedList } from '@/hooks/use-paged-list';
import { rangeToInstants } from '@/utils/date-range';
import { userRealtimeChannel } from '@/utils/realtime-channel';
import { useSettlementStore } from '@/store/use-settlement-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

export function useGastoData({ historyRange }) {
    const { id } = useParams();
    const { token, user } = useAuth();
    const navigate = useNavigate();
    const [gasto, setGasto] = useState(null);
    const [loading, setLoading] = useState(false);
    const shared = useCompartidos();
    const pendingResponses = pendingResponsesForGasto(shared, gasto);

    const sharedRef = useRef(false);
    const entityIdRef = useRef(null);
    const leavePausedRef = useRef(() => {});

    useEffect(() => {
        sharedRef.current = Boolean(gasto?.was_shared);
        entityIdRef.current = gasto?.financial_entity_id ?? null;
    }, [gasto]);

    const load = useCallback(
        async (silent = false) => {
            try {
                if (!silent) setLoading(true);
                const res = await fetchGastoById(id, token);
                setGasto(res);
            } catch (err) {
                if (err?.code === ErrorCode.EXPENSE_PAUSED) {
                    leavePausedRef.current();
                    return;
                }
                console.error('Error cargando gasto', err);
                const entityId = entityIdRef.current;
                navigate(entityId ? `/app/entidades/${entityId}` : '/app/entidades');
            } finally {
                if (!silent) setLoading(false);
            }
        },
        [id, token, navigate],
    );

    useEffect(() => {
        load();
    }, [load]);

    const historyParams = useMemo(
        () => rangeToInstants(historyRange.from, historyRange.to),
        [historyRange.from, historyRange.to],
    );

    const fetchHistoryPage = useCallback(
        async (before) => {
            const page = await fetchGastoMovements(id, { before, ...historyParams }, token);
            return { items: page.items, next: page.next_before };
        },
        [id, token, historyParams],
    );

    const history = usePagedList(fetchHistoryPage, { enabled: Boolean(token) });
    const reloadHistoryRef = useRef(history.reload);
    const loadedGasto = useRef(null);

    useEffect(() => {
        reloadHistoryRef.current = history.reload;
    }, [history.reload]);

    useEffect(() => {
        if (!gasto) return;
        if (loadedGasto.current) reloadHistoryRef.current({ silent: true });
        loadedGasto.current = gasto;
    }, [gasto]);

    const pusherEvents = useMemo(() => {
        const refreshIfShared = async () => {
            if (!sharedRef.current) return;
            try {
                setGasto(await fetchGastoById(id, token));
            } catch (err) {
                if (err?.code === ErrorCode.EXPENSE_PAUSED) leavePausedRef.current();
                else console.error('Error actualizando gasto', err);
            }
        };
        return {
            'compartido.nuevo': refreshIfShared,
            'compartido.aprobado': refreshIfShared,
            'compartido.rechazado': refreshIfShared,
            'compartido.desvinculado': refreshIfShared,
            'entidad.eliminada': refreshIfShared,
            'pago.pendiente': refreshIfShared,
            'pago.confirmado': refreshIfShared,
            'pago.rechazado': refreshIfShared,
            'pago.retirado': refreshIfShared,
            'pago.reversion_solicitada': refreshIfShared,
            'pago.reversion_cancelada': refreshIfShared,
            'pago.reversion_aceptada': refreshIfShared,
            'pago.reversion_rechazada': refreshIfShared,
            'edicion.solicitada': refreshIfShared,
            'edicion.aprobada': (data) =>
                data?.paused === true && String(data.purchaseId) === String(id)
                    ? leavePausedRef.current()
                    : refreshIfShared(),
            'edicion.rechazada': refreshIfShared,
            'edicion.cancelada': refreshIfShared,
        };
    }, [id, token]);

    usePusherChannel(userRealtimeChannel(user?.id), pusherEvents);

    const leavePaused = useCallback(() => {
        useSettlementStore.getState().applyUnmarked([id]);
        useSnackbarStore.getState().show(t('common.expensePaused'), 'success', 'pause_circle');
        const entityId = entityIdRef.current;
        navigate(entityId ? `/app/entidades/${entityId}` : '/app/entidades');
    }, [id, navigate]);

    useEffect(() => {
        leavePausedRef.current = leavePaused;
    }, [leavePaused]);

    async function actualizar(payload) {
        if (!gasto) return;
        const vigente = await fetchGastoById(gasto.id, token);
        const changes = vigente.shared_edit_locks ? sharedEditChanges(gasto, payload) : null;
        if (!changes) {
            const updated = await updateGasto(gasto.id, payload, token);
            setGasto(updated);
            return;
        }
        await solicitarEdicionCompartida(gasto.id, changes, token);
        const { image_url, category_ids } = payload;
        const updated = await updateGasto(gasto.id, { image_url, category_ids }, token);
        setGasto(updated);
        const otra = gasto.shared_counterparty?.name ?? t('people.otherPerson');
        useSnackbarStore
            .getState()
            .show(t('detail.editRequestSent', { name: otra }), 'success', 'pending_actions');
    }

    async function cancelarEdicion() {
        const request = gasto?.pending_edit_request;
        if (!request) return;
        try {
            await cancelarEdicionCompartida(request.id, token);
            await load(true);
            useSnackbarStore.getState().show(t('detalleGasto.editRequestCancelled'), 'success');
        } catch (err) {
            console.error('Error cancelando la edición', err);
        }
    }

    async function transferir(entityId, entityName) {
        if (!gasto) return;
        const updated = await updateGasto(gasto.id, { financial_entity_id: entityId }, token);
        setGasto(updated);
        useSnackbarStore
            .getState()
            .show(t('detail.transferred', { name: entityName }), 'success', 'swap_horiz');
    }

    async function compartir() {
        if (!gasto) return;
        try {
            const updated = await compartirGasto(gasto.id, token);
            setGasto(updated);
            const destinatario = gasto.share_target_name ?? t('people.otherPerson');
            useSnackbarStore
                .getState()
                .show(t('detalleGasto.expenseShared', { name: destinatario }), 'success', 'group');
        } catch (err) {
            console.error('Error compartiendo gasto', err);
        }
    }

    async function settleQuota({ comment = null, quotas = 1, amount = null } = {}) {
        if (!gasto) return;
        try {
            const updated = await settleQuotaApi(gasto.id, token, {
                direct: true,
                comment,
                quotas,
                amount,
            });
            useSettlementStore.getState().applyUnmarked([gasto.id]);
            setGasto(updated);
            useSnackbarStore
                .getState()
                .show(
                    quotas > 1
                        ? t('detalleGasto.paymentsRecorded', { count: quotas })
                        : t('common.paymentRecordedInTheExpenseHistory'),
                    'success',
                    'check_circle',
                );
        } catch (err) {
            console.error('Error registrando pago', err);
        }
    }

    async function revertirPago(movement) {
        if (!gasto || !movement) return;
        const mensajes = {
            revertido: t('detalleGasto.paymentRevertedInTheExpenseHistory'),
            retirado: t('detalleGasto.paymentWithdrawnTheInstallmentIsUnpaidAgain'),
            solicitada: t('detalleGasto.weAskedTheOtherPersonToConfirm'),
        };
        try {
            const { resultado, gasto: updated } = await revertirPagoApi(
                gasto.id,
                movement.id,
                token,
            );
            setGasto(updated);
            useSnackbarStore.getState().show(mensajes[resultado], 'success', 'undo');
        } catch (err) {
            console.error('Error revirtiendo pago', err);
        }
    }

    async function cancelarReversion(movement) {
        if (!gasto || !movement) return;
        try {
            await cancelarReversionApi(movement.id, token);
            await load(true);
            useSnackbarStore.getState().show(t('detalleGasto.reversalRequestCancelled'), 'success');
        } catch (err) {
            console.error('Error cancelando la reversión', err);
        }
    }

    async function eliminar() {
        if (!gasto) return false;
        try {
            await deleteGasto(gasto.id, token);
            useSettlementStore.getState().applyUnmarked([gasto.id]);
            return true;
        } catch {
            return false;
        }
    }

    async function pausar() {
        if (!gasto) return false;
        try {
            const result = await pausarGasto(gasto.id, token);
            if (result?.requested) {
                await load(true);
                const otra = gasto.shared_counterparty?.name ?? t('people.otherPerson');
                useSnackbarStore
                    .getState()
                    .show(
                        t('common.pauseRequestSent', { name: otra }),
                        'success',
                        'pending_actions',
                    );
                return false;
            }
            useSettlementStore.getState().applyUnmarked([gasto.id]);
            useSnackbarStore.getState().show(t('common.expensePaused'), 'success', 'pause_circle');
            return true;
        } catch {
            return false;
        }
    }

    return {
        gasto,
        history,
        actualizar,
        transferir,
        compartir,
        settleQuota,
        revertirPago,
        cancelarReversion,
        cancelarEdicion,
        eliminar,
        pausar,
        leavePaused,
        load,
        loading,
        shared,
        pendingResponses,
    };
}
