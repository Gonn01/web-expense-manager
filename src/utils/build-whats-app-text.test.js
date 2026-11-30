import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import { buildWhatsAppText } from './build-whats-app-text';

const gasto = (overrides) => ({
    amount_per_quota: 100,
    currency_type: 'ARS',
    type: 'EGRESO',
    fixed_expense: false,
    payed_quotas: 1,
    number_of_quotas: 3,
    is_postponed: false,
    ...overrides,
});

const GROUP = {
    name: 'Juan',
    items: [
        gasto({ id: 1, name: 'Cena' }),
        gasto({ id: 2, name: 'Heladera', amount_per_quota: 250 }),
        gasto({ id: 3, name: 'Viaje', is_postponed: true }),
    ],
};

const paidHeladera = (it) => it.id === 2;

describe('buildWhatsAppText', () => {
    it('sin pagados lista todos los gastos activos en el total', () => {
        const text = buildWhatsAppText(GROUP, 'ARS', 'ARS', null);

        expect(text).toContain('Cena');
        expect(text).toContain('Heladera');
        expect(text).not.toContain('Viaje');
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
