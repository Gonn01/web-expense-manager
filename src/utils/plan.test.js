import { describe, it, expect } from 'vitest';
import { Plan } from './enums';
import { isPaidPlan, planUsageRows, referralProgress, resolvePlan } from './plan';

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
            { entities: 10, active_expenses: 50, categories: 5, linked_people: 6 },
            { entities: 3, active_expenses: 12, categories: 0, linked_people: 1 },
        );

        expect(rows).toEqual([
            { labelKey: 'entities', used: 3, limit: 10 },
            { labelKey: 'activeExpenses', used: 12, limit: 50 },
            { labelKey: 'categories', used: 0, limit: 5 },
            { labelKey: 'linkedPeople', used: 1, limit: 6 },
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

describe('referralProgress', () => {
    it('cuenta los invitados hacia el próximo mes con lo que falta', () => {
        expect(
            referralProgress({
                effective: 4,
                per_reward: 3,
                next_reward_at: 6,
                remaining: 2,
                bonus_until: '2027-02-22T12:00:00Z',
                banked_months: 0,
            }),
        ).toEqual({
            done: 1,
            total: 3,
            percent: 33,
            bonusUntil: '2027-02-22T12:00:00Z',
            bankedMonths: 0,
        });
    });

    it('recién ganado un mes arranca de cero y conserva los meses guardados', () => {
        expect(
            referralProgress({
                effective: 3,
                per_reward: 3,
                next_reward_at: 6,
                remaining: 3,
                banked_months: 2,
            }),
        ).toMatchObject({ done: 0, percent: 0, bonusUntil: null, bankedMonths: 2 });
    });

    it('toma de la API cuántos invitados hacen falta por mes', () => {
        expect(
            referralProgress({ effective: 1, per_reward: 5, next_reward_at: 5, remaining: 4 }),
        ).toMatchObject({ done: 1, total: 5, percent: 20 });
    });

    it('sin datos del premio no muestra nada', () => {
        expect(referralProgress(null)).toBeNull();
        expect(referralProgress({ effective: 1, remaining: 2 })).toBeNull();
    });
});
