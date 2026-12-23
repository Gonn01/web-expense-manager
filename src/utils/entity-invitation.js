import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

export const InviteChoice = Object.freeze({
    INVITE: 'invite',
    CREATE: 'create',
    CANCEL: 'cancel',
});

export const isUnknownEmailError = (error) => error?.code === ErrorCode.USER_EMAIL_NOT_FOUND;

export const hasPendingInvitation = (entity) =>
    Boolean(entity && entity.linked_user_id == null && entity.pending_invitation);

export const invitationShareText = (link) => t('invitation.shareMessage', { link });

export const whatsAppShareUrl = (link) =>
    `https://wa.me/?text=${encodeURIComponent(invitationShareText(link))}`;

export const withoutInvitationUrl = (entity) => {
    if (!entity || !('invitation_url' in entity)) return entity;
    const rest = { ...entity };
    delete rest.invitation_url;
    return rest;
};
