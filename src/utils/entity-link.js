import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

export const ENTITY_LINK_ERROR_CODES = Object.freeze([
    ErrorCode.ENTITY_ALREADY_LINKED,
    ErrorCode.USER_EMAIL_NOT_FOUND,
    ErrorCode.CANNOT_LINK_OWN_ACCOUNT,
]);

export const isEntityLinkError = (error) => ENTITY_LINK_ERROR_CODES.includes(error?.code);

export const entityLinkFailedMessage = (error) =>
    t('entity.linkFailedNotCreated', {
        reason: String(error?.message ?? '').replace(/[.\s]+$/, ''),
    });
