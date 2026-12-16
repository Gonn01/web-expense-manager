import { useShallow } from 'zustand/react/shallow';
import useAuth from '@/store/use-auth-store';
import { usePlanStore } from '@/store/use-plan-store';
import { isPaidPlan, resolvePlan } from '@/utils/plan';

export function usePlan() {
    const { token, user } = useAuth(useShallow((s) => ({ token: s.token, user: s.user })));
    const store = usePlanStore(
        useShallow((s) => ({
            storeToken: s.token,
            storePlan: s.plan,
            limits: s.limits,
            usage: s.usage,
            loadPlan: s.loadPlan,
        })),
    );
    const plan = resolvePlan({
        storeToken: store.storeToken,
        storePlan: store.storePlan,
        token,
        user,
    });
    const loaded = store.storeToken === token;

    return {
        plan,
        isPaid: isPaidPlan(plan),
        limits: loaded ? store.limits : null,
        usage: loaded ? store.usage : null,
        reload: () => (token ? store.loadPlan(token) : undefined),
    };
}
