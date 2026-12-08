import { describe, expect, it } from 'vitest';
import { Currency } from '@/utils/enums';
import { overallSummaryIn } from './stat-card-lines';

const rates = { USD: 1000, EUR: 1200 };

describe('overallSummaryIn', () => {
    it('convierte ingresos, sueldo y egresos de todas las monedas a la moneda pedida', () => {
        const summaryByCurrency = {
            [Currency.ARS]: { cuota_ingreso: 500000, sueldo: 400000, cuota_egreso: 150000 },
            [Currency.USD]: { cuota_ingreso: 100, cuota_egreso: 50 },
        };

        const { summary, unconverted } = overallSummaryIn(summaryByCurrency, Currency.ARS, rates);

        expect(unconverted).toEqual([]);
        expect(summary).toEqual({
            cuota_ingreso: 600000,
            sueldo: 400000,
            cuota_egreso: 200000,
            cuota_balance: 400000,
        });
    });

    it('convierte a una moneda preferida distinta de ARS', () => {
        const summaryByCurrency = {
            [Currency.ARS]: { cuota_ingreso: 0, cuota_egreso: 100000 },
            [Currency.USD]: { cuota_ingreso: 300, sueldo: 200, cuota_egreso: 0 },
        };

        const { summary } = overallSummaryIn(summaryByCurrency, Currency.USD, rates);

        expect(summary).toEqual({
            cuota_ingreso: 300,
            sueldo: 200,
            cuota_egreso: 100,
            cuota_balance: 200,
        });
    });

    it('sin cotizaciones deja afuera las otras monedas y las informa', () => {
        const summaryByCurrency = {
            [Currency.ARS]: { cuota_ingreso: 1000, cuota_egreso: 400 },
            [Currency.USD]: { cuota_ingreso: 0, cuota_egreso: 10 },
            [Currency.EUR]: { cuota_ingreso: 0, cuota_egreso: 0 },
        };

        const { summary, unconverted } = overallSummaryIn(summaryByCurrency, Currency.ARS, null);

        expect(unconverted).toEqual([Currency.USD]);
        expect(summary.cuota_balance).toBe(600);
    });

    it('sin datos devuelve todo en cero', () => {
        const { summary, unconverted } = overallSummaryIn(null, Currency.ARS, rates);

        expect(unconverted).toEqual([]);
        expect(summary).toEqual({
            cuota_ingreso: 0,
            sueldo: 0,
            cuota_egreso: 0,
            cuota_balance: 0,
        });
    });
});
