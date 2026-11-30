import { describe, it, expect } from 'vitest';
import { normalizePaymentComment, PAYMENT_COMMENT_MAX_LENGTH } from './payment-comment';

describe('normalizePaymentComment', () => {
    it('quita los espacios de los extremos', () => {
        expect(normalizePaymentComment('  transferencia del 5/12  ')).toBe(
            'transferencia del 5/12',
        );
    });

    it('devuelve null si queda vacío o no es texto', () => {
        expect(normalizePaymentComment('   ')).toBeNull();
        expect(normalizePaymentComment('')).toBeNull();
        expect(normalizePaymentComment(undefined)).toBeNull();
        expect(normalizePaymentComment(5)).toBeNull();
    });

    it('recorta al largo máximo que acepta la API', () => {
        const comment = normalizePaymentComment('a'.repeat(PAYMENT_COMMENT_MAX_LENGTH + 10));
        expect(comment).toHaveLength(PAYMENT_COMMENT_MAX_LENGTH);
    });
});
