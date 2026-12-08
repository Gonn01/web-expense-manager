import { describe, expect, it } from 'vitest';
import { ExpenseType } from '@/utils/enums';
import {
    partialPaymentSummary,
    partialPaymentTotals,
    validatePartialAmount,
} from './partial-payment';

const gasto = (id, overrides = {}) => ({
    id,
    type: ExpenseType.EGRESO,
    currency_type: 'ARS',
    amount_per_quota: 100,
    ...overrides,
});

describe('partialPaymentTotals', () => {
    it('suma por moneda todos los egresos de la entidad, marcados o no', () => {
        const items = [
            gasto(1, { amount_per_quota: 600 }),
            gasto(2, { amount_per_quota: 400.1 }),
            gasto(3, { currency_type: 'USD', amount_per_quota: 20 }),
            gasto(4, { type: ExpenseType.INGRESO, amount_per_quota: 999 }),
        ];

        expect(partialPaymentTotals(items, { 1: {} })).toEqual([
            { currency: 'ARS', total: 1000.1, count: 2 },
            { currency: 'USD', total: 20, count: 1 },
        ]);
    });

    it('deja afuera los postergados', () => {
        const items = [gasto(1), gasto(2, { is_postponed: true, amount_per_quota: 50 })];

        expect(partialPaymentTotals(items, {})).toEqual([
            { currency: 'ARS', total: 100, count: 1 },
        ]);
    });

    it('usa el monto escrito al marcar un gasto variable y el estimado si no está marcado', () => {
        const items = [
            gasto(1, { amount_per_quota: 100, variable_amount: true }),
            gasto(2, { amount_per_quota: 80, variable_amount: true }),
        ];

        expect(partialPaymentTotals(items, { 1: { amount: 135.5 } })).toEqual([
            { currency: 'ARS', total: 215.5, count: 2 },
        ]);
    });

    it('sin egresos no hay totales', () => {
        expect(partialPaymentTotals([gasto(1, { type: ExpenseType.INGRESO })], {})).toEqual([]);
    });
});

describe('partialPaymentSummary', () => {
    it('calcula el remanente', () => {
        expect(partialPaymentSummary(1000, { paid_amount: 700 })).toEqual({
            paid: 700,
            total: 1000,
            remainder: 300,
            covered: false,
        });
    });

    it('avisa cuando lo pagado ya cubre el total marcado', () => {
        expect(partialPaymentSummary(500, { paid_amount: 700 }).covered).toBe(true);
    });

    it('sin pago parcial no hay resumen', () => {
        expect(partialPaymentSummary(1000, null)).toBeNull();
    });
});

describe('validatePartialAmount', () => {
    it('acepta un monto mayor a 0 y menor al total', () => {
        expect(validatePartialAmount(999.99, 1000)).toBeNull();
    });

    it('rechaza 0, vacío o texto', () => {
        expect(validatePartialAmount(0, 1000)).toBe('invalid');
        expect(validatePartialAmount('', 1000)).toBe('invalid');
        expect(validatePartialAmount('abc', 1000)).toBe('invalid');
    });

    it('rechaza un monto que cubre el total', () => {
        expect(validatePartialAmount(1000, 1000)).toBe('notLess');
        expect(validatePartialAmount(1500, 1000)).toBe('notLess');
    });
});
