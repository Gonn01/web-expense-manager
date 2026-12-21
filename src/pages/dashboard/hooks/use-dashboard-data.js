import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    fetchDashboardData,
    createGasto,
    postergarGasto as postergarGastoApi,
    favoritoGasto as favoritoGastoApi,
    favoritoEntidad as favoritoEntidadApi,
} from '@/services/api';

import useAuth from '@/store/use-auth-store';
import { useSettlements } from './use-settlements.js';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { useCompartidos } from '@/hooks/use-compartidos';
import { sharedPendingByEntity } from '@/utils/pending-responses';
import { userRealtimeChannel } from '@/utils/realtime-channel';
import { useSettlementStore } from '@/store/use-settlement-store';
import { Currency, ExpenseStatus, ExpenseType } from '@/utils/enums';
import { useEntitiesStore } from '@/store/use-entities-store';
import { beginScreenRequest, hasScreenCache, useCachedState } from '@/store/use-screen-cache-store';
import {
    addCreatedToGroups,
    buildDashboardGroups,
    changePendingCount,
    keepsGroupOnDashboard,
    replaceDashboardGroup,
    totalPendingCount,
} from '../utils/dashboard-groups';

const getEntityById = (id) => useEntitiesStore.getState().getEntityById(id);

const CURRENCY_VALUES = Object.values(Currency);
const GROUPS_CACHE_KEY = 'dashboard.groups';
const PENDING_CACHE_KEY = 'dashboard.pendingTotal';
const NO_GROUPS = [];

export function useDashboardData() {
    const { sessionId, user } = useAuth();
    const { handleConfirm } = useSettlements(sessionId);

    const [groups, setGroups, loaded] = useCachedState(GROUPS_CACHE_KEY, NO_GROUPS);
    const groupsRef = useRef(groups);
    const [pendingTotal, setPendingTotal] = useCachedState(PENDING_CACHE_KEY, 0);
    const [loading, setLoading] = useState(!loaded);
    const [busyKeys, setBusyKeys] = useState(() => new Set());
    const shared = useCompartidos();
    const entities = useEntitiesStore((s) => s.entities);
    const sharedByEntity = useMemo(
        () => sharedPendingByEntity({ compartidos: shared.compartidos }, entities),
        [shared.compartidos, entities],
    );

    const runBusy = useCallback(async (key, fn) => {
        setBusyKeys((prev) => new Set(prev).add(key));
        try {
            return await fn();
        } finally {
            setBusyKeys((prev) => {
                const next = new Set(prev);
                next.delete(key);
                return next;
            });
        }
    }, []);

    const patchGasto = useCallback(
        (gastoId, patch) => {
            setGroups((prev) =>
                prev.map((g) => ({
                    ...g,
                    items: g.items.map((it) =>
                        String(it.id) === String(gastoId) ? { ...it, ...patch } : it,
                    ),
                })),
            );
        },
        [setGroups],
    );

    const summaryByCurrency = useMemo(() => {
        if (!loaded) return null;
        const totals = Object.fromEntries(
            CURRENCY_VALUES.map((cur) => [
                cur,
                { egreso: 0, ingreso: 0, cuotaEgreso: 0, cuotaIngreso: 0 },
            ]),
        );

        groups.forEach((group) => {
            group.items.forEach((g) => {
                if (g.is_postponed) return;
                const curr = g.currency_type;
                const restante = g.amount - g.payed_quotas * g.amount_per_quota;
                const cuota = Number(g.amount_per_quota || 0);

                if (g.type === ExpenseType.INGRESO) {
                    totals[curr].ingreso += restante;
                    totals[curr].cuotaIngreso += cuota;
                } else {
                    totals[curr].egreso += restante;
                    totals[curr].cuotaEgreso += cuota;
                }
            });
        });

        return CURRENCY_VALUES.reduce((acc, cur) => {
            acc[cur] = {
                total_egreso: totals[cur].egreso,
                total_ingreso: totals[cur].ingreso,
                total_balance: totals[cur].ingreso - totals[cur].egreso,
                cuota_egreso: totals[cur].cuotaEgreso,
                cuota_ingreso: totals[cur].cuotaIngreso,
                cuota_balance: totals[cur].cuotaIngreso - totals[cur].cuotaEgreso,
            };
            return acc;
        }, {});
    }, [groups, loaded]);

    useEffect(() => {
        groupsRef.current = groups;
    }, [groups]);

    const loadDashboard = useCallback(
        async ({ silent = false } = {}) => {
            if (!sessionId) return;

            const isLatest = beginScreenRequest(GROUPS_CACHE_KEY);
            try {
                if (!silent && !hasScreenCache(GROUPS_CACHE_KEY)) setLoading(true);
                const entities = await fetchDashboardData(sessionId);
                if (!isLatest()) return;

                setPendingTotal(
                    entities.reduce((sum, e) => sum + (Number(e.pending_count) || 0), 0),
                );

                setGroups(buildDashboardGroups(entities));
            } catch (err) {
                console.error('Error cargando dashboard:', err);
            } finally {
                if (isLatest()) setLoading(false);
            }
        },
        [sessionId, setGroups, setPendingTotal],
    );

    const reloadSilently = useCallback(() => loadDashboard({ silent: true }), [loadDashboard]);

    const updateAfterPayment = useCallback(
        (updatedItems) => {
            const updatedById = new Map(updatedItems.map((it) => [String(it.id), it]));

            const newGroups = groups
                .map((group) => {
                    const newItems = group.items
                        .map((it) => {
                            const server = updatedById.get(String(it.id));
                            if (!server) return it;

                            const updated = {
                                ...it,
                                ...server,
                                progress: server.fixed_expense
                                    ? 100
                                    : Math.min(
                                          (server.payed_quotas / server.number_of_quotas) * 100,
                                          100,
                                      ),
                            };

                            if (server.fixed_expense) return updated;

                            if (server.payed_quotas >= server.number_of_quotas) return null;

                            return updated;
                        })
                        .filter(Boolean);

                    return { ...group, items: newItems };
                })
                .filter(keepsGroupOnDashboard);

            setGroups(newGroups);
        },
        [groups, setGroups],
    );

    const settleQuotas = useCallback(
        async (items, options) => {
            const updatedItems = await handleConfirm(items, options);
            updateAfterPayment(updatedItems);
            return updatedItems;
        },
        [handleConfirm, updateAfterPayment],
    );

    const crearGasto = useCallback(
        async (payload) => {
            const created = await createGasto(payload, sessionId);
            const { payment_expense: paymentExpense, ...gasto } = created;

            let next = addCreatedToGroups(groups, gasto, getEntityById);
            if (next && paymentExpense)
                next = addCreatedToGroups(next, paymentExpense, getEntityById);
            if (!next) {
                await loadDashboard({ silent: true });
                return created;
            }

            setGroups(next);
            if (gasto.status === ExpenseStatus.PENDING_APPROVAL) setPendingTotal((t) => t + 1);
            return created;
        },
        [sessionId, groups, loadDashboard, setGroups, setPendingTotal],
    );

    const postergarGasto = useCallback(
        (gastoId, postponed) =>
            runBusy(`postpone:${gastoId}`, async () => {
                try {
                    await postergarGastoApi(gastoId, postponed, sessionId);
                    patchGasto(gastoId, { is_postponed: postponed });
                    if (postponed) useSettlementStore.getState().applyUnmarked([gastoId]);
                } catch (err) {
                    console.error('Error postergando gasto:', err);
                }
            }),
        [sessionId, runBusy, patchGasto],
    );

    const favoritoGasto = useCallback(
        (gastoId, favorite) =>
            runBusy(`favGasto:${gastoId}`, async () => {
                try {
                    await favoritoGastoApi(gastoId, favorite, sessionId);
                    patchGasto(gastoId, { is_favorite: favorite });
                } catch (err) {
                    console.error('Error marcando favorito:', err);
                }
            }),
        [sessionId, runBusy, patchGasto],
    );

    const favoritoEntidad = useCallback(
        (entidadId, favorite) =>
            runBusy(`favEntidad:${entidadId}`, async () => {
                try {
                    await favoritoEntidadApi(entidadId, favorite, sessionId);
                    setGroups((prev) =>
                        prev.map((g) =>
                            String(g.id) === String(entidadId)
                                ? { ...g, is_favorite: favorite }
                                : g,
                        ),
                    );
                } catch (err) {
                    console.error('Error marcando favorito de entidad:', err);
                }
            }),
        [sessionId, runBusy, setGroups],
    );

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const reloadEntity = useCallback(
        async (entityId) => {
            if (!sessionId) return;
            const isLatest = beginScreenRequest(`${GROUPS_CACHE_KEY}.${entityId}`);
            try {
                const entities = await fetchDashboardData(sessionId, { entityId });
                if (!isLatest()) return;
                let next = null;
                setGroups((prev) => (next = replaceDashboardGroup(prev, entityId, entities)));
                if (next) setPendingTotal(totalPendingCount(next));
            } catch (err) {
                console.error('Error recargando entidad del dashboard:', err);
            }
        },
        [sessionId, setGroups, setPendingTotal],
    );

    const descontarPendiente = useCallback(
        (entityId) => {
            setGroups((prev) => changePendingCount(prev, entityId, -1));
            setPendingTotal((t) => Math.max(0, t - 1));
        },
        [setGroups, setPendingTotal],
    );

    const onCompartidoAprobado = useCallback(
        ({ entityId } = {}) => {
            if (entityId == null) {
                reloadSilently();
                return;
            }
            descontarPendiente(entityId);
            reloadEntity(entityId);
        },
        [descontarPendiente, reloadEntity, reloadSilently],
    );

    const onCompartidoRechazado = useCallback(
        ({ entityId } = {}) => {
            if (entityId == null) {
                reloadSilently();
                return;
            }
            descontarPendiente(entityId);
        },
        [descontarPendiente, reloadSilently],
    );

    const onPagoPendiente = useCallback(
        ({ copyId } = {}) => {
            const tieneLaCopia =
                copyId != null &&
                groupsRef.current.some((g) =>
                    g.items.some((it) => String(it.id) === String(copyId)),
                );
            if (!tieneLaCopia) {
                reloadSilently();
                return;
            }
            setGroups((prev) =>
                prev.map((g) => ({
                    ...g,
                    items: g.items.map((it) =>
                        String(it.id) === String(copyId)
                            ? {
                                  ...it,
                                  counterparty_pending_quotas:
                                      (Number(it.counterparty_pending_quotas) || 0) + 1,
                              }
                            : it,
                    ),
                })),
            );
        },
        [reloadSilently, setGroups],
    );

    const pusherEvents = useMemo(
        () => ({
            'compartido.nuevo': reloadSilently,
            'compartido.aprobado': onCompartidoAprobado,
            'compartido.rechazado': onCompartidoRechazado,
            'compartido.descartado': reloadSilently,
            'compartido.desvinculado': reloadSilently,
            'compartido.retirado': reloadSilently,
            'entidad.eliminada': reloadSilently,
            'pago.pendiente': onPagoPendiente,
            'pago.confirmado': reloadSilently,
            'pago.rechazado': reloadSilently,
            'pago.retirado': reloadSilently,
            'pago.reversion_aceptada': reloadSilently,
            'edicion.aprobada': reloadSilently,
        }),
        [onCompartidoAprobado, onCompartidoRechazado, onPagoPendiente, reloadSilently],
    );

    usePusherChannel(userRealtimeChannel(user?.id), pusherEvents);

    return {
        groups,
        setGroups,
        pendingTotal,
        shared,
        entities,
        sharedByEntity,
        reloadSilently,
        summaryByCurrency,
        loadDashboard,
        getSummaryForCurrency: (currency) => summaryByCurrency?.[currency] ?? null,
        settleQuotas,
        crearGasto,
        postergarGasto,
        favoritoGasto,
        favoritoEntidad,
        busyKeys,
        loading,
    };
}
