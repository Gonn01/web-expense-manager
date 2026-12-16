import { create } from 'zustand';
import { fetchPlan } from '@/services/api';

export const usePlanStore = create((set) => ({
    token: null,
    plan: null,
    limits: null,
    usage: null,

    loadPlan: async (token) => {
        try {
            const data = await fetchPlan(token);
            set({ token, plan: data.plan, limits: data.limits, usage: data.usage });
        } catch {}
    },
}));
