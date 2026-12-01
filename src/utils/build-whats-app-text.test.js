import { describe, expect, it } from 'vitest';
import { buildWhatsAppText } from './build-whats-app-text';

const gasto = (overrides) => ({
    name: 'Gasto',
    amount_per_quota: 100,
    currency_type: 'ARS',
    type: 'EGRESO',
    fixed_expense: false,
    payed_quotas: 1,
    number_of_quotas: 3,
    is_postponed: false,
    ...overrides,
});

const build = (items, selectedCurrency = null) =>
    buildWhatsAppText({ name: 'Juan', items }, selectedCurrency, 'ARS', {});

describe('buildWhatsAppText', () => {
    it('con solo egresos no repite el total antes del resumen final', () => {
        const text = build([gasto({ name: 'Luz' }), gasto({ name: 'Gas', amount_per_quota: 50 })]);

        expect(text).not.toContain('En total te debo');
        expect(text).toMatch(/Te debo en total: 150([.,]0+)? ARS\*$/);
    });

    it('con solo ingresos no repite el total antes del resumen final', () => {
        const text = build([gasto({ type: 'INGRESO' })]);

        expect(text).not.toContain('En total me debés');
        expect(text).toContain('Me debés en total:');
    });

    it('con egresos e ingresos muestra los totales de cada lado y la resta', () => {
        const text = build([gasto({ amount_per_quota: 300 }), gasto({ type: 'INGRESO' })]);

        expect(text).toContain('En total te debo');
        expect(text).toContain('En total me debés');
        expect(text).toMatch(/\(300([.,]0+)? - 100([.,]0+)?\)$/);
    });

    it('lista los postergados en su propia sección sin sumarlos al total', () => {
        const text = build([
            gasto({ name: 'Luz' }),
            gasto({ name: 'Viaje', amount_per_quota: 900, is_postponed: true }),
            gasto({ name: 'Cena', type: 'INGRESO', amount_per_quota: 40, is_postponed: true }),
        ]);

        expect(text).toContain('Postergados, te debo (ARS)');
        expect(text).toContain('• Viaje: 900.00 ARS');
        expect(text).toContain('Postergados, me debés (ARS)');
        expect(text).toContain('• Cena: 40.00 ARS');
        expect(text).toMatch(/Te debo en total: 100([.,]0+)? ARS\*$/);
    });

    it('con una moneda elegida incluye solo los postergados de esa moneda', () => {
        const text = build(
            [
                gasto({ name: 'Luz' }),
                gasto({ name: 'Hotel', currency_type: 'USD', is_postponed: true }),
            ],
            'ARS',
        );

        expect(text).not.toContain('Hotel');
        expect(text).not.toContain('Postergados');
    });

    it('muestra la cuota que se va a pagar, no la última pagada', () => {
        const text = build([
            gasto({ name: 'Tele', payed_quotas: 1, number_of_quotas: 3 }),
            gasto({ name: 'Heladera', payed_quotas: 0, number_of_quotas: 12 }),
        ]);

        expect(text).toContain('• Tele: 100.00 ARS · Cuota 2/3');
        expect(text).toContain('• Heladera: 100.00 ARS · Cuota 1/12');
    });

    it('no pasa de la última cuota', () => {
        const text = build([gasto({ payed_quotas: 3, number_of_quotas: 3 })]);

        expect(text).toContain('Cuota 3/3');
    });

    it('los gastos fijos muestran su tipo en lugar de una cuota', () => {
        const text = build([gasto({ name: 'Alquiler', fixed_expense: true })]);

        expect(text).toContain('• Alquiler: 100.00 ARS · Gasto fijo');
    });
});
