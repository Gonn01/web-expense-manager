import { useEffect, useState, useCallback, useMemo } from 'react';
import {
    fetchFinancialEntityById,
    createGasto,
    updateFinancialEntity,
    updateEntityMercadoPagoAlias,
    deleteFinancialEntity,
    vincularUsuarioEntidad,
    desvincularUsuarioEntidad,
    restaurarGasto as restaurarGastoApi,
    settleQuota as settleQuotaApi,
} from '@/services/api';
import useAuth from '@/store/use-auth-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import { useParams } from 'react-router-dom';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { userRealtimeChannel } from '@/utils/realtime-channel';
import { useCompartidos } from '@/hooks/use-compartidos';
import { pendingResponsesForEntity } from '@/utils/pending-responses';
import { t } from '@/i18n';

export function useEntidadData() {
    const { id } = useParams();
    const { token, user } = useAuth();

    const [entity, setEntity] = useState(null);
    const [loading, setLoading] = useState(true);
    const shared = useCompartidos();
    const pendingResponses = pendingResponsesForEntity(shared, entity);

    const loadEntity = useCallback(
        async ({ silent = false } = {}) => {
            if (!token) return;
            try {
                if (!silent) setLoading(true);
                const data = await fetchFinancialEntityById(id, token);
                setEntity(data);
            } catch (err) {
                console.error('Error cargando entidad', err);
            } finally {
                if (!silent) setLoading(false);
            }
        },
        [id, token],
    );

    useEffect(() => {
        loadEntity();
    }, [loadEntity]);

    const pusherEvents = useMemo(() => {
        const reloadSilently = () => loadEntity({ silent: true });
        return {
            'compartido.nuevo': reloadSilently,
            'compartido.aprobado': reloadSilently,
            'compartido.rechazado': reloadSilently,
            'compartido.descartado': reloadSilently,
            'compartido.desvinculado': reloadSilently,
            'entidad.eliminada': reloadSilently,
            'pago.pendiente': reloadSilently,
            'pago.confirmado': reloadSilently,
            'pago.rechazado': reloadSilently,
            'pago.retirado': reloadSilently,
            'pago.reversion_solicitada': reloadSilently,
            'pago.reversion_cancelada': reloadSilently,
            'pago.reversion_aceptada': reloadSilently,
            'pago.reversion_rechazada': reloadSilently,
            'edicion.aprobada': reloadSilently,
        };
    }, [loadEntity]);

    usePusherChannel(userRealtimeChannel(user?.id), pusherEvents);

    const stats = useMemo(() => {
        if (!entity) return { amount: 0, debts: 0, fixed: 0, finalized: 0, pending: 0 };

        let totalAmount = 0;
        let fixedCount = 0;

        const sumar = (g) => {
            const amount = Number(g.amount || 0);

            if (g.fixed_expense) fixedCount += 1;

            totalAmount += amount;
        };

        entity.gastos_activos.forEach(sumar);
        entity.gastos_inactivos.forEach(sumar);
        entity.gastos_fijos?.forEach(sumar);

        return {
            amount: totalAmount,
            debts: entity.gastos_activos.length,
            fixed: fixedCount,
            finalized: entity.gastos_inactivos.length,
            pending: entity.gastos_pendientes?.length ?? 0,
        };
    }, [entity]);

    const crearGastoEntidad = useCallback(
        async (payload) => {
            const nuevo = await createGasto(payload, token);
            const isFixed = nuevo.fixed_expense === true;
            const paid = Number(nuevo.payed_quotas || 0);
            const total = Number(nuevo.number_of_quotas || 0);

            setEntity((prev) => {
                if (nuevo.status === 'PENDING_APPROVAL') {
                    return {
                        ...prev,
                        gastos_pendientes: [...(prev.gastos_pendientes ?? []), nuevo],
                    };
                }

                if (isFixed) {
                    return {
                        ...prev,
                        gastos_activos: [...prev.gastos_activos, nuevo],
                    };
                }

                if (total > 0) {
                    const isFinished = paid >= total;

                    return {
                        ...prev,
                        gastos_activos: isFinished
                            ? prev.gastos_activos
                            : [...prev.gastos_activos, nuevo],

                        gastos_inactivos: isFinished
                            ? [...prev.gastos_inactivos, nuevo]
                            : prev.gastos_inactivos,
                    };
                }

                return {
                    ...prev,
                    gastos_activos: [...prev.gastos_activos, nuevo],
                };
            });

            return nuevo;
        },
        [token],
    );

    const actualizarEntidad = useCallback(
        async (newName) => {
            const data = await updateFinancialEntity(id, newName, token);
            useEntitiesStore.getState().updateEntity(id, { name: data.name });
            setEntity((prev) =>
                prev
                    ? { ...prev, name: data.name, movements: data.movements ?? prev.movements }
                    : prev,
            );
        },
        [id, token],
    );

    const actualizarAliasMercadoPago = useCallback(
        async (alias) => {
            const data = await updateEntityMercadoPagoAlias(id, alias, token);
            setEntity((prev) =>
                prev
                    ? {
                          ...prev,
                          mercado_pago_alias: data.mercado_pago_alias ?? null,
                          movements: data.movements ?? prev.movements,
                      }
                    : prev,
            );
        },
        [id, token],
    );

    const eliminarEntidad = useCallback(async () => {
        const deleted = await deleteFinancialEntity(id, token);
        useSettlementStore.getState().applyUnmarked(deleted?.deleted_purchase_ids);
        useEntitiesStore.getState().removeEntity(id);
    }, [id, token]);

    const restaurarGasto = useCallback(
        async (gastoId) => {
            const restored = await restaurarGastoApi(gastoId, token);
            setEntity((prev) =>
                prev
                    ? {
                          ...prev,
                          gastos_eliminados: (prev.gastos_eliminados ?? []).filter(
                              (g) => g.id !== gastoId,
                          ),
                          gastos_activos: [restored, ...prev.gastos_activos],
                      }
                    : prev,
            );
        },
        [token],
    );

    const vincularUsuario = useCallback(
        async (email) => {
            const updated = await vincularUsuarioEntidad(id, email, token);
            useEntitiesStore.getState().updateEntity(id, {
                linked_user_id: updated.linked_user_id,
                linked_user_name: updated.linked_user_name,
                linked_user_email: updated.linked_user_email,
            });
            setEntity((prev) => ({
                ...prev,
                linked_user_id: updated.linked_user_id,
                linked_user_name: updated.linked_user_name,
                linked_user_email: updated.linked_user_email,
            }));
        },
        [id, token],
    );

    const desvincularUsuario = useCallback(async () => {
        await desvincularUsuarioEntidad(id, token);
        useEntitiesStore.getState().updateEntity(id, {
            linked_user_id: null,
            linked_user_name: null,
            linked_user_email: null,
        });
        setEntity((prev) => ({
            ...prev,
            linked_user_id: null,
            linked_user_name: null,
            linked_user_email: null,
        }));
    }, [id, token]);

    const settleQuota = useCallback(
        async (gasto, { comment = null } = {}) => {
            try {
                const updated = await settleQuotaApi(gasto.id, token, { direct: true, comment });
                const isFinished =
                    !updated.fixed_expense &&
                    Number(updated.payed_quotas) >= Number(updated.number_of_quotas);

                setEntity((prev) => {
                    if (!prev) return prev;
                    let movedToInactive = false;
                    const activos = prev.gastos_activos.reduce((acc, g) => {
                        if (g.id !== updated.id) {
                            acc.push(g);
                        } else if (!isFinished) {
                            acc.push(updated);
                        } else {
                            movedToInactive = true;
                        }
                        return acc;
                    }, []);
                    return {
                        ...prev,
                        gastos_activos: activos,
                        gastos_inactivos: movedToInactive
                            ? [updated, ...prev.gastos_inactivos]
                            : prev.gastos_inactivos,
                    };
                });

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
        [token],
    );

    return {
        entity,
        stats,
        loading,
        crearGastoEntidad,
        actualizarEntidad,
        actualizarAliasMercadoPago,
        eliminarEntidad,
        vincularUsuario,
        desvincularUsuario,
        settleQuota,
        setEntity,
        gastosEliminados: entity?.gastos_eliminados ?? [],
        restaurarGasto,
        shared,
        pendingResponses,
        reloadSilently: () => loadEntity({ silent: true }),
    };
}
