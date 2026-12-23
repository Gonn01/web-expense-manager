import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import useAuth from '@/store/use-auth-store';
import { usePlanStore } from '@/store/use-plan-store';
import { isPaidPlan, resolvePlan } from '@/utils/plan';

export function usePlan() {
    const { sessionId, user } = useAuth(
        useShallow((s) => ({ sessionId: s.sessionId, user: s.user })),
    );
    const store = usePlanStore(
        useShallow((s) => ({
            storeSessionId: s.sessionId,
            storePlan: s.plan,
            bonus: s.bonus,
            limits: s.limits,
            usage: s.usage,
            referrals: s.referrals,
            loadPlan: s.loadPlan,
        })),
    );
    const plan = resolvePlan({
        storeSessionId: store.storeSessionId,
        storePlan: store.storePlan,
        sessionId,
        user,
    });
    const loaded = store.storeSessionId === sessionId;
    const { loadPlan } = store;
    const reload = useCallback(
        () => (sessionId ? loadPlan(sessionId) : undefined),
        [sessionId, loadPlan],
    );

    return {
        plan,
        isPaid: isPaidPlan(plan),
        bonus: loaded && store.bonus,
        limits: loaded ? store.limits : null,
        usage: loaded ? store.usage : null,
        referrals: loaded ? store.referrals : null,
        reload,
    };
}
