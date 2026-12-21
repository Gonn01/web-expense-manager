import { describe, it, expect } from 'vitest';
import { Plan } from './enums';
import { isPaidPlan, planUsageRows, resolvePlan } from './plan';

describe('resolvePlan', () => {
    it('usa el plan cargado para la sesión actual', () => {
        expect(
            resolvePlan({
                storeSessionId: 'a',
                storePlan: Plan.PAGO,
                sessionId: 'a',
                user: { plan: Plan.GRATIS },
            }),
        ).toBe(Plan.PAGO);
    });

    it('ignora un plan cargado con otra sesión y usa el del usuario', () => {
        expect(
            resolvePlan({
                storeSessionId: 'viejo',
                storePlan: Plan.PAGO,
                sessionId: 'a',
                user: { plan: Plan.GRATIS },
            }),
        ).toBe(Plan.GRATIS);
    });

    it('sin datos asume Gratis', () => {
        expect(
            resolvePlan({ storeSessionId: null, storePlan: null, sessionId: 'a', user: {} }),
        ).toBe(Plan.GRATIS);
    });
});

describe('isPaidPlan', () => {
    it('solo Pago es pago', () => {
        expect(isPaidPlan(Plan.PAGO)).toBe(true);
        expect(isPaidPlan(Plan.GRATIS)).toBe(false);
        expect(isPaidPlan(null)).toBe(false);
    });
});

describe('planUsageRows', () => {
    it('arma el uso de cada límite', () => {
        const rows = planUsageRows(
            { entities: 10, active_expenses: 50, categories: 5, linked_people: 2 },
            { entities: 3, active_expenses: 12, categories: 0, linked_people: 1 },
        );

        expect(rows).toEqual([
            { labelKey: 'entities', used: 3, limit: 10 },
            { labelKey: 'activeExpenses', used: 12, limit: 50 },
            { labelKey: 'categories', used: 0, limit: 5 },
            { labelKey: 'linkedPeople', used: 1, limit: 2 },
        ]);
    });

    it('sin límites (plan Pago) deja el límite en null', () => {
        expect(planUsageRows(null, { entities: 30 })[0]).toEqual({
            labelKey: 'entities',
            used: 30,
            limit: null,
        });
    });
});
