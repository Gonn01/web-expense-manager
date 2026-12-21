import { Plan } from './enums';

export const LIMITES_GRATIS_HISTORY_MONTHS = 3;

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
        ['linkedPeople', 'linked_people'],
    ].map(([labelKey, field]) => ({
        labelKey,
        used: usage?.[field] ?? 0,
        limit: limits?.[field] ?? null,
    }));
