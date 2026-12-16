import { describe, it, expect } from 'vitest';
import { receivedPaidQuotas } from './received-paid-quotas';

describe('receivedPaidQuotas', () => {
    it('suma las cuotas ya confirmadas y las que se confirman al aceptar', () => {
        expect(receivedPaidQuotas({ payed_quotas: 1, pending_payments: 2 })).toBe(3);
    });

    it('tolera campos ausentes', () => {
        expect(receivedPaidQuotas({})).toBe(0);
        expect(receivedPaidQuotas(null)).toBe(0);
    });
});
