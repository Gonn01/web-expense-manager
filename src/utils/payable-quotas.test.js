import { describe, it, expect } from 'vitest';
import { clampQuotas, MAX_PAYMENT_QUOTAS, maxPayableQuotas } from './payable-quotas';

describe('maxPayableQuotas', () => {
    it('devuelve las cuotas que no están pagas ni pendientes', () => {
        expect(maxPayableQuotas({ number_of_quotas: 12, payed_quotas: 3, pending_quotas: 2 })).toBe(
            7,
        );
    });

    it('un gasto fijo no tiene cuotas libres que lo limiten', () => {
        expect(
            maxPayableQuotas({ fixed_expense: true, number_of_quotas: 0, payed_quotas: 5 }),
        ).toBe(MAX_PAYMENT_QUOTAS);
    });

    it('nunca baja de una cuota', () => {
        expect(maxPayableQuotas({ number_of_quotas: 3, payed_quotas: 3 })).toBe(1);
        expect(maxPayableQuotas(null)).toBe(1);
    });

    it('sin pending_quotas cuenta solo las pagas', () => {
        expect(maxPayableQuotas({ number_of_quotas: 6, payed_quotas: 2 })).toBe(4);
    });
});

describe('clampQuotas', () => {
    it('limita la cantidad entre 1 y el máximo', () => {
        expect(clampQuotas(5, 3)).toBe(3);
        expect(clampQuotas(0, 3)).toBe(1);
        expect(clampQuotas('', 3)).toBe(1);
        expect(clampQuotas('2', 3)).toBe(2);
        expect(clampQuotas(2.7, 3)).toBe(2);
    });
});
