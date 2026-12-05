import { describe, expect, it } from 'vitest';
import { salaryOf, summaryWithSalary } from './salary';

const summary = (ingreso, egreso) => ({
    total_egreso: 0,
    total_ingreso: 0,
    total_balance: 0,
    cuota_egreso: egreso,
    cuota_ingreso: ingreso,
    cuota_balance: ingreso - egreso,
});

describe('salaryOf', () => {
    it('devuelve el sueldo con su moneda', () => {
        expect(salaryOf({ sueldo: '1500', sueldo_currency: 'USD' })).toEqual({
            amount: 1500,
            currency: 'USD',
        });
    });

    it('usa ARS si la moneda no es válida', () => {
        expect(salaryOf({ sueldo: 100, sueldo_currency: 'XXX' })?.currency).toBe('ARS');
    });

    it('sin sueldo o en cero devuelve null', () => {
        expect(salaryOf(null)).toBeNull();
        expect(salaryOf({ sueldo: null })).toBeNull();
        expect(salaryOf({ sueldo: 0 })).toBeNull();
    });
});

describe('summaryWithSalary', () => {
    it('suma el sueldo a los ingresos y al balance de su moneda', () => {
        const result = summaryWithSalary(
            { ARS: summary(100, 300), USD: summary(0, 50) },
            { amount: 1000, currency: 'ARS' },
        );
        expect(result.ARS).toMatchObject({
            cuota_ingreso: 1100,
            cuota_egreso: 300,
            cuota_balance: 800,
            sueldo: 1000,
        });
        expect(result.USD).toEqual(summary(0, 50));
    });

    it('crea la moneda del sueldo si no tenía gastos', () => {
        const result = summaryWithSalary({ ARS: summary(0, 10) }, { amount: 5, currency: 'EUR' });
        expect(result.EUR).toMatchObject({ cuota_ingreso: 5, cuota_balance: 5, sueldo: 5 });
    });

    it('sin sueldo devuelve el resumen sin cambios', () => {
        const base = { ARS: summary(1, 2) };
        expect(summaryWithSalary(base, null)).toBe(base);
        expect(summaryWithSalary(null, { amount: 1, currency: 'ARS' })).toBeNull();
    });
});
