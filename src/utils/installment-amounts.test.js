import { describe, it, expect } from 'vitest';
import { installmentAmountFromTotal, totalFromInstallmentAmount } from './installment-amounts';

describe('totalFromInstallmentAmount', () => {
    it('multiplica el monto por cuota por la cantidad de cuotas', () => {
        expect(totalFromInstallmentAmount('15000', '12')).toBe('180000');
    });

    it('redondea a dos decimales', () => {
        expect(totalFromInstallmentAmount('0.1', '3')).toBe('0.3');
        expect(totalFromInstallmentAmount('1250.55', '3')).toBe('3751.65');
    });

    it('devuelve vacío si falta el monto o la cantidad no es válida', () => {
        expect(totalFromInstallmentAmount('', '12')).toBe('');
        expect(totalFromInstallmentAmount('0', '12')).toBe('');
        expect(totalFromInstallmentAmount('100', '')).toBe('');
        expect(totalFromInstallmentAmount('100', '0')).toBe('');
        expect(totalFromInstallmentAmount('100', '2.5')).toBe('');
    });
});

describe('installmentAmountFromTotal', () => {
    it('divide el total por la cantidad de cuotas', () => {
        expect(installmentAmountFromTotal('180000', '12')).toBe('15000');
    });

    it('redondea a dos decimales', () => {
        expect(installmentAmountFromTotal('100', '3')).toBe('33.33');
        expect(installmentAmountFromTotal('1000.5', '2')).toBe('500.25');
    });

    it('devuelve vacío si falta el total o la cantidad no es válida', () => {
        expect(installmentAmountFromTotal('', '3')).toBe('');
        expect(installmentAmountFromTotal('100', '')).toBe('');
        expect(installmentAmountFromTotal('100', '-1')).toBe('');
    });
});
