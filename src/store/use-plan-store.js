import { create } from 'zustand';
import { fetchPlan } from '@/services/api';

export const usePlanStore = create((set) => ({
    sessionId: null,
    plan: null,
    limits: null,
    usage: null,

    loadPlan: async (sessionId) => {
        try {
            const data = await fetchPlan(sessionId);
            set({ sessionId, plan: data.plan, limits: data.limits, usage: data.usage });
        } catch {}
    },
}));
