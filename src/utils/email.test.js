import { describe, expect, it } from 'vitest';
import { ErrorCode } from '@/utils/error-codes';
import { invalidEmailError, isInvalidEmailError, isValidEmail } from './email';

describe('isValidEmail', () => {
    it.each(['ana@test.com', '  Ana@Mail.com.ar ', 'a.b+c@d.io'])('acepta %j', (email) => {
        expect(isValidEmail(email)).toBe(true);
    });

    it.each(['juan', 'juan@gmail', '@test.com', 'ana @test.com', '', null, 123])(
        'rechaza %j',
        (email) => {
            expect(isValidEmail(email)).toBe(false);
        },
    );

    it('rechaza un email de más de 254 caracteres', () => {
        expect(isValidEmail(`${'a'.repeat(250)}@x.com`)).toBe(false);
    });
});

describe('isInvalidEmailError', () => {
    it('reconoce el VALIDATION_ERROR del campo email, el de la API y el del cliente', () => {
        expect(
            isInvalidEmailError({ code: ErrorCode.VALIDATION_ERROR, details: { field: 'email' } }),
        ).toBe(true);
        expect(isInvalidEmailError(invalidEmailError())).toBe(true);
    });

    it('no confunde otros errores de validación ni el email sin cuenta', () => {
        expect(isInvalidEmailError({ code: ErrorCode.VALIDATION_ERROR, details: null })).toBe(
            false,
        );
        expect(isInvalidEmailError({ code: ErrorCode.USER_EMAIL_NOT_FOUND })).toBe(false);
    });
});
