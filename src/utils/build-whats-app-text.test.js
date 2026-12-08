import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import {
    DASHBOARD_SUMMARY_SEPARATOR,
    buildDashboardWhatsAppText,
    buildWhatsAppText,
} from './build-whats-app-text';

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

describe('buildWhatsAppText con gastos pagados en la sesión', () => {
    const GROUP = {
        name: 'Juan',
        items: [
            gasto({ id: 1, name: 'Cena' }),
            gasto({ id: 2, name: 'Heladera', amount_per_quota: 250 }),
            gasto({ id: 3, name: 'Viaje', is_postponed: true }),
        ],
    };

    const paidHeladera = (it) => it.id === 2;
    const postponedTitle = t('share.postponedIOweYou', { currency: 'ARS' });

    it('sin pagados lista todos los gastos activos en el total', () => {
        const text = buildWhatsAppText(GROUP, 'ARS', 'ARS', null);
        const [owed, postponed] = text.split(postponedTitle);

        expect(owed).toContain('Cena');
        expect(owed).toContain('Heladera');
        expect(owed).not.toContain('Viaje');
        expect(postponed).toContain('Viaje');
        expect(text).not.toContain(t('share.paidInSession'));
        expect(text).toContain(`${t('share.summaryIOweYou')} 350`);
    });

    it('los pagados en la sesión van aparte y no cuentan en el total', () => {
        const text = buildWhatsAppText(GROUP, 'ARS', 'ARS', null, paidHeladera);
        const [owed, paid] = text.split(t('share.paidInSession'));

        expect(owed).toContain('Cena');
        expect(owed).not.toContain('Heladera');
        expect(paid).toContain('Heladera');
        expect(paid).toContain(t('share.installmentProgress', { number: 2, total: 3 }));
        expect(text).toContain(`${t('share.summaryIOweYou')} 100`);
    });

    it('sin moneda elegida también separa los pagados', () => {
        const text = buildWhatsAppText(GROUP, null, 'ARS', null, paidHeladera);

        expect(text).toContain(t('share.paidInSession'));
        expect(text).toContain(`${t('share.summaryIOweYou')} 100`);
    });
});

describe('buildDashboardWhatsAppText', () => {
    it('une el resumen de cada entidad con gastos, separados', () => {
        const groups = [
            { name: 'Juan', items: [gasto({ name: 'Luz' })] },
            { name: 'Vacía', items: [] },
            { name: 'Ana', items: [gasto({ name: 'Gas' })] },
        ];

        const text = buildDashboardWhatsAppText(groups, null, 'ARS', {});

        const blocks = text.split(DASHBOARD_SUMMARY_SEPARATOR);
        expect(blocks).toHaveLength(2);
        expect(blocks[0]).toBe(buildWhatsAppText(groups[0], null, 'ARS', {}));
        expect(blocks[1]).toContain('*Ana*');
        expect(text).not.toContain('Vacía');
    });

    it('sin entidades con gastos devuelve un texto vacío', () => {
        expect(buildDashboardWhatsAppText([{ name: 'Juan', items: [] }], null, 'ARS', {})).toBe('');
    });
});
