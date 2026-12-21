import { create } from 'zustand';
import useAuth from '@/store/use-auth-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { useCompartidosStore } from '@/store/use-compartidos-store';
import {
    fetchSettlementSession,
    startSettlementSession,
    setSettlementItem,
    setSettlementPartial,
    finishSettlementSession,
    discardSettlementSession,
} from '@/services/api';
import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

const sessionId = () => useAuth.getState().sessionId;
const toast = (msg, type = 'error') => useSnackbarStore.getState().show(msg, type);

function itemsToMap(items = []) {
    const map = {};
    for (const it of items) {
        map[String(it.purchase_id)] = {
            checked_at: it.checked_at,
            amount: it.amount != null ? Number(it.amount) : null,
        };
    }
    return map;
}

function partialsOf(data) {
    return (data?.partials ?? []).map((p) => ({
        entity_id: Number(p.entity_id),
        currency: p.currency,
        paid_amount: Number(p.paid_amount),
        remainder_name: p.remainder_name,
    }));
}

async function withPending(set, ids, fn) {
    const keys = ids.map(String);
    set((s) => {
        const next = { ...s.pendingIds };
        for (const k of keys) next[k] = true;
        return { pendingIds: next };
    });
    try {
        return await fn();
    } finally {
        set((s) => {
            const next = { ...s.pendingIds };
            for (const k of keys) delete next[k];
            return { pendingIds: next };
        });
    }
}

export const useSettlementStore = create((set, get) => ({
    active: false,
    session: null,
    checkedExpenses: {},
    partials: [],
    pendingIds: {},
    loading: false,
    loaded: false,

    loadSession: async () => {
        if (!sessionId()) return;
        set({ loading: true });
        try {
            const data = await fetchSettlementSession(sessionId());
            if (data?.session) {
                set({
                    active: true,
                    session: data.session,
                    checkedExpenses: itemsToMap(data.items),
                    partials: partialsOf(data),
                });
            } else {
                set({ active: false, session: null, checkedExpenses: {}, partials: [] });
            }
        } catch (err) {
            console.error('Error cargando sesión de pago:', err);
        } finally {
            set({ loading: false, loaded: true });
        }
    },

    startSession: async () => {
        if (!sessionId()) return;
        try {
            const data = await startSettlementSession(sessionId());
            set({
                active: true,
                session: data.session,
                checkedExpenses: itemsToMap(data.items),
                partials: partialsOf(data),
            });
            toast(t('common.settleModeOn'), 'success');
        } catch (err) {
            console.error('Error iniciando sesión de pago:', err);
        }
    },

    finishSession: async () => {
        if (!get().session) return null;
        try {
            const snapshot = await finishSettlementSession(sessionId());
            set({ active: false, session: null, checkedExpenses: {}, partials: [] });
            const confirmados = (snapshot?.items ?? []).filter(
                (it) => it.payment_role === 'confirmacion',
            ).length;
            if (confirmados > 0) {
                useCompartidosStore
                    .getState()
                    .setPendingPaymentsCount((c) => Math.max(0, c - confirmados));
            }
            return snapshot;
        } catch (err) {
            console.error('Error cerrando sesión de pago:', err);
            if (err?.code === ErrorCode.SETTLEMENT_EMPTY) get().loadSession();
            return null;
        }
    },

    discardSession: async () => {
        if (!get().session) return;
        try {
            await discardSettlementSession(sessionId());
        } catch (err) {
            console.error('Error descartando sesión de pago:', err);
        } finally {
            set({ active: false, session: null, checkedExpenses: {}, partials: [] });
        }
    },

    partialOf: (entityId, currency) =>
        get().partials.find((p) => p.entity_id === Number(entityId) && p.currency === currency) ??
        null,

    setPartial: async ({ entityId, currency, amount, name }) => {
        if (!get().session) return false;
        try {
            const data = await setSettlementPartial(
                { entityId, currency, amount, name },
                sessionId(),
            );
            set({ checkedExpenses: itemsToMap(data.items), partials: partialsOf(data) });
            return true;
        } catch (err) {
            console.error('Error guardando el pago parcial:', err);
            return false;
        }
    },

    revertEntity: async (entityId, expenses) => {
        if (!get().session) return;
        await get().setExpensesChecked(expenses, null, false);
        const left = get().partials.filter((p) => p.entity_id === Number(entityId));
        for (const partial of left) {
            await get().setPartial({ entityId, currency: partial.currency, amount: null });
        }
    },

    isChecked: (id) => Boolean(get().checkedExpenses[String(id)]),

    isPending: (id) => Boolean(get().pendingIds[String(id)]),

    toggleExpense: async (expense) => {
        const { session, checkedExpenses } = get();
        if (!session) return;
        const checked = !checkedExpenses[String(expense.id)];
        await withPending(set, [expense.id], async () => {
            try {
                const data = await setSettlementItem(
                    { purchase_id: expense.id, checked },
                    sessionId(),
                );
                set({ checkedExpenses: itemsToMap(data.items), partials: partialsOf(data) });
            } catch (err) {
                console.error('Error marcando gasto:', err);
            }
        });
    },

    setExpensesChecked: async (expenses, _entityName, checked) => {
        const { session } = get();
        if (!session || !expenses?.length) return;
        const ids = expenses.map((e) => e.id);
        await withPending(set, ids, async () => {
            try {
                const data = await setSettlementItem({ purchase_ids: ids, checked }, sessionId());
                set({ checkedExpenses: itemsToMap(data.items), partials: partialsOf(data) });
            } catch (err) {
                console.error('Error marcando entidad:', err);
            }
        });
    },

    applyMarked: (ids, amounts = {}) => {
        if (!get().session || !ids?.length) return;
        set((s) => {
            const next = { ...s.checkedExpenses };
            for (const id of ids) {
                const previous = next[String(id)];
                next[String(id)] = {
                    checked_at: previous?.checked_at ?? null,
                    amount: amounts[String(id)] ?? previous?.amount ?? null,
                };
            }
            return { checkedExpenses: next };
        });
    },

    applyUnmarked: (ids) => {
        if (!ids?.length) return;
        const hadMark = ids.some((id) => get().checkedExpenses[String(id)]);
        set((s) => {
            const next = { ...s.checkedExpenses };
            for (const id of ids) delete next[String(id)];
            return { checkedExpenses: next };
        });
        if (hadMark && get().partials.length > 0) get().refreshPartials();
    },

    refreshPartials: async () => {
        if (!sessionId()) return;
        try {
            const data = await fetchSettlementSession(sessionId());
            set({ partials: partialsOf(data) });
        } catch (err) {
            console.error('Error actualizando los pagos parciales:', err);
        }
    },
}));
