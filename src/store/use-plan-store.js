import { create } from 'zustand';
import { fetchPlan } from '@/services/api';

export const usePlanStore = create((set) => ({
    sessionId: null,
    plan: null,
    bonus: false,
    limits: null,
    usage: null,
    referrals: null,

    loadPlan: async (sessionId) => {
        try {
            const data = await fetchPlan(sessionId);
            set({
                sessionId,
                plan: data.plan,
                bonus: data.bonus === true,
                limits: data.limits,
                usage: data.usage,
                referrals: data.referrals ?? null,
            });
        } catch {}
    },
}));
