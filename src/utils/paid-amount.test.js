import { describe, it, expect } from 'vitest';
import { isVariableAmount, parsePaidAmount } from './paid-amount';

describe('isVariableAmount', () => {
    it('solo un gasto fijo puede tener monto variable', () => {
        expect(isVariableAmount({ fixed_expense: true, variable_amount: true })).toBe(true);
        expect(isVariableAmount({ fixed_expense: false, variable_amount: true })).toBe(false);
        expect(isVariableAmount({ fixed_expense: true, variable_amount: false })).toBe(false);
        expect(isVariableAmount(null)).toBe(false);
    });
});

describe('parsePaidAmount', () => {
    it('convierte el texto del campo en número', () => {
        expect(parsePaidAmount('87500.5')).toBe(87500.5);
        expect(parsePaidAmount(1200)).toBe(1200);
    });

    it('devuelve null si está vacío o no es mayor a 0', () => {
        expect(parsePaidAmount('')).toBeNull();
        expect(parsePaidAmount('  ')).toBeNull();
        expect(parsePaidAmount(undefined)).toBeNull();
        expect(parsePaidAmount('0')).toBeNull();
        expect(parsePaidAmount('-3')).toBeNull();
        expect(parsePaidAmount('abc')).toBeNull();
    });
});
