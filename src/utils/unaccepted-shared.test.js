import { describe, it, expect } from 'vitest';
import { isUnacceptedSharedOriginal } from './unaccepted-shared';
import { ExpenseStatus } from '@/utils/enums';

const original = (overrides = {}) => ({
    financial_entity_id: 7,
    shared_from_id: null,
    status: ExpenseStatus.PENDING_APPROVAL,
    ...overrides,
});

describe('isUnacceptedSharedOriginal', () => {
    it('reconoce el gasto enviado que la otra persona todavía no aceptó o rechazó', () => {
        expect(isUnacceptedSharedOriginal(original())).toBe(true);
        expect(isUnacceptedSharedOriginal(original({ status: ExpenseStatus.REJECTED }))).toBe(true);
    });

    it('no incluye un gasto aceptado ni la copia de quien lo recibe', () => {
        expect(isUnacceptedSharedOriginal(original({ status: ExpenseStatus.ACTIVE }))).toBe(false);
        expect(
            isUnacceptedSharedOriginal(original({ financial_entity_id: null, shared_from_id: 3 })),
        ).toBe(false);
        expect(isUnacceptedSharedOriginal(null)).toBe(false);
    });
});
