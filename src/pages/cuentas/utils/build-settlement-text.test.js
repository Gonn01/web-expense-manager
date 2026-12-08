import { describe, expect, it } from 'vitest';
import { buildSettlementEntityText, buildSettlementSnapshotText } from './build-settlement-text';

const item = (overrides = {}) => ({
    name: 'Gasto',
    amount_per_quota: 10,
    currency: 'ARS',
    type: 'EGRESO',
    entity_name: 'Juan',
    ...overrides,
});

const ITEMS_JUAN = [
    item({ name: 'Netflix', amount_per_quota: 100, fixed_expense: true }),
    item({ name: 'Préstamo', amount_per_quota: 250.5, quota_number: 2, number_of_quotas: 6 }),
    item({ name: 'Sueldo', amount_per_quota: 50, type: 'INGRESO' }),
    item({ name: 'Viaje', amount_per_quota: 20, currency: 'USD', quota_number: 3 }),
    item({ name: 'Varios', amount_per_quota: 10, currency: 'USD' }),
];

describe('buildSettlementEntityText', () => {
    it('separa pagado y cobrado por moneda, con una línea por gasto y sus totales', () => {
        expect(buildSettlementEntityText('Juan', ITEMS_JUAN)).toBe(
            [
                '*Juan*',
                '',
                '*Pagado (ARS):*',
                '• Netflix: 100.00 ARS · Gasto fijo',
                '• Préstamo: 250.50 ARS · Cuota 2/6',
                '*Total pagado:* 350.50 ARS',
                '',
                '*Cobrado (ARS):*',
                '• Sueldo: 50.00 ARS · Cobro',
                '*Total cobrado:* 50.00 ARS',
                '',
                '*Pagado (USD):*',
                '• Viaje: 20.00 USD · Cuota 3',
                '• Varios: 10.00 USD · Pago',
                '*Total pagado:* 30.00 USD',
            ].join('\n'),
        );
    });

    it('describe un ingreso fijo como «Ingreso fijo»', () => {
        const text = buildSettlementEntityText('Ana', [
            item({ name: 'Alquiler', type: 'INGRESO', fixed_expense: true }),
        ]);

        expect(text).toContain('• Alquiler: 10.00 ARS · Ingreso fijo');
    });
});

describe('buildSettlementSnapshotText', () => {
    it('arma título, fechas, bloques por entidad, totales del mes con el neto y el conteo', () => {
        const snapshot = {
            started_at: '2026-11-01T12:00:00Z',
            finished_at: '2026-11-10T12:00:00Z',
            items: ITEMS_JUAN,
            totals: {
                byCurrency: {
                    ARS: { egreso: 350.5, ingreso: 50 },
                    USD: { egreso: 30, ingreso: 0 },
                },
                items: 5,
                entities: 1,
            },
        };

        const text = buildSettlementSnapshotText(snapshot, 'noviembre de 2026');

        expect(
            text.startsWith(
                '*Sesión de pago de noviembre de 2026*\n_01/11/2026 → 10/11/2026_\n\n────────\n\n*Juan*',
            ),
        ).toBe(true);
        expect(text).toContain(buildSettlementEntityText('Juan', ITEMS_JUAN));
        expect(text).toContain('*Total pagado:* 30.00 USD\n\n────────\n\n*TOTALES DEL MES*');
        expect(text).toContain('• ARS: pagado 350.50 · cobrado 50.00 · neto -300.50');
        expect(text).toContain('• USD: pagado 30.00 · cobrado 0.00 · neto -30.00');
        expect(text.endsWith('_5 gastos · 1 entidades_')).toBe(true);
    });

    it('sin totals no muestra los totales del mes y cuenta gastos y entidades de los ítems', () => {
        const snapshot = {
            items: [
                item({ name: 'Cena', entity_name: 'Juan' }),
                item({ name: 'Taxi', entity_name: 'Ana' }),
            ],
        };

        const text = buildSettlementSnapshotText(snapshot, 'octubre de 2026');

        expect(text.startsWith('*Sesión de pago de octubre de 2026*\n\n────────\n\n*Juan*')).toBe(
            true,
        );
        expect(text).toContain(
            'Cena: 10.00 ARS · Pago\n*Total pagado:* 10.00 ARS\n\n────────\n\n*Ana*',
        );
        expect(text).toContain('*Total pagado:* 10.00 ARS\n\n────────\n\n_2 gastos');
        expect(text).not.toContain('TOTALES DEL MES');
        expect(text.endsWith('_2 gastos · 2 entidades_')).toBe(true);
    });

    it('con un pago parcial descuenta el remanente de lo pagado y lo explica en la entidad', () => {
        const snapshot = {
            items: [
                item({ name: 'Cuota', amount_per_quota: 600, entity_id: 3 }),
                item({ name: 'Seguro', amount_per_quota: 400, entity_id: 3 }),
            ],
            partials: [
                {
                    entity_id: 3,
                    currency: 'ARS',
                    total_amount: 1000,
                    paid_amount: 700,
                    remainder_amount: 300,
                    remainder_name: 'Saldo Visa',
                },
            ],
            totals: { byCurrency: { ARS: { egreso: 1000, ingreso: 0, remanente: 300 } } },
        };

        const text = buildSettlementSnapshotText(snapshot, 'diciembre de 2026');

        expect(text).toContain(
            '_Pago parcial: 700.00 ARS de 1000.00 ARS. Faltaron 300.00 ARS, que quedaron en «Saldo Visa»._',
        );
        expect(text).toContain(
            '• ARS: pagado 700.00 · cobrado 0.00 · neto -700.00 · pendiente 300.00',
        );
    });
});
