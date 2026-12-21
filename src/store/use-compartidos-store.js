import { create } from 'zustand';
import { fetchCompartidos } from '@/services/api';
import { compartidosCounters } from '@/utils/compartidos-actions';

export const useCompartidosStore = create((set) => ({
    pendingCount: 0,
    pendingPaymentsCount: 0,

    setPendingCount: (count) =>
        set((s) => ({
            pendingCount: typeof count === 'function' ? count(s.pendingCount) : count,
        })),

    setPendingPaymentsCount: (count) =>
        set((s) => ({
            pendingPaymentsCount:
                typeof count === 'function' ? count(s.pendingPaymentsCount) : count,
        })),

    loadPendingCount: async (sessionId) => {
        if (!sessionId) return;
        try {
            const data = await fetchCompartidos(sessionId);
            const { gastos, pagos } = compartidosCounters({ ...data, compartidos: data });
            set({ pendingCount: gastos, pendingPaymentsCount: pagos });
        } catch (err) {
            console.error('Error cargando compartidos pendientes', err);
        }
    },
}));
