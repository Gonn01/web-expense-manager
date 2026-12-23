import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const EMAIL_FIELD = 'email';

export const isValidEmail = (value) =>
    typeof value === 'string' &&
    value.trim().length <= MAX_EMAIL_LENGTH &&
    EMAIL_PATTERN.test(value.trim());

export const isInvalidEmailError = (error) =>
    error?.code === ErrorCode.VALIDATION_ERROR && error?.details?.field === EMAIL_FIELD;

export const invalidEmailMessage = () => t('entity.invalidEmail');

export const invalidEmailError = () =>
    Object.assign(new Error(invalidEmailMessage()), {
        code: ErrorCode.VALIDATION_ERROR,
        details: { field: EMAIL_FIELD },
    });
