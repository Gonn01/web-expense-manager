import { t } from '@/i18n';

export const ENTITY_LINK_ERROR_CODES = Object.freeze([
    'ENTIDAD_YA_VINCULADA',
    'USUARIO_EMAIL_NOT_FOUND',
    'VINCULAR_CUENTA_PROPIA',
]);

export const isEntityLinkError = (error) => ENTITY_LINK_ERROR_CODES.includes(error?.code);

export const entityLinkFailedMessage = (error) =>
    t('entity.linkFailedNotCreated', {
        reason: String(error?.message ?? '').replace(/[.\s]+$/, ''),
    });
