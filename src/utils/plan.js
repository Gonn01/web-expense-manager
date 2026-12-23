import { Plan } from './enums';

export const LIMITES_GRATIS_HISTORY_MONTHS = 3;

export const PLAN_PAYMENT_ALIAS = 'gonzalo.rigoni01';

export function resolvePlan({ storeSessionId, storePlan, sessionId, user }) {
    if (storePlan && storeSessionId === sessionId) return storePlan;
    return user?.plan ?? Plan.GRATIS;
}

export const isPaidPlan = (plan) => plan === Plan.PAGO;

export const planUsageRows = (limits, usage) =>
    [
        ['entities', 'entities'],
        ['activeExpenses', 'active_expenses'],
        ['categories', 'categories'],
    ].map(([labelKey, field]) => ({
        labelKey,
        used: usage?.[field] ?? 0,
        limit: limits?.[field] ?? null,
    }));

export function referralProgress(referrals) {
    const total = referrals?.per_reward;
    if (!Number.isInteger(total) || total <= 0) return null;
    const remaining = Math.min(Math.max(referrals.remaining ?? total, 0), total);
    const done = total - remaining;
    return {
        done,
        total,
        percent: Math.round((done / total) * 100),
        bonusUntil: referrals.bonus_until ?? null,
        bankedMonths: referrals.banked_months ?? 0,
    };
}
