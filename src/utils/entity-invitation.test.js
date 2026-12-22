import { describe, expect, it } from 'vitest';
import { ErrorCode } from '@/utils/error-codes';
import {
    hasPendingInvitation,
    invitationShareText,
    isUnknownEmailError,
    whatsAppShareUrl,
    withoutInvitationUrl,
} from './entity-invitation';

const LINK = 'https://expense.example/invitacion/abc_123';

describe('entity-invitation', () => {
    it('reconoce solo el error de email sin cuenta', () => {
        expect(isUnknownEmailError({ code: ErrorCode.USER_EMAIL_NOT_FOUND })).toBe(true);
        expect(isUnknownEmailError({ code: ErrorCode.ENTITY_ALREADY_LINKED })).toBe(false);
        expect(isUnknownEmailError(null)).toBe(false);
    });

    it('solo cuenta la invitación pendiente de una entidad sin vincular', () => {
        const pending_invitation = { email: 'a@b.com', expires_at: null };
        expect(hasPendingInvitation({ linked_user_id: null, pending_invitation })).toBe(true);
        expect(hasPendingInvitation({ linked_user_id: 3, pending_invitation })).toBe(false);
        expect(hasPendingInvitation({ linked_user_id: null, pending_invitation: null })).toBe(
            false,
        );
        expect(hasPendingInvitation(undefined)).toBe(false);
    });

    it('arma el mensaje con el link sin escaparlo', () => {
        expect(invitationShareText(LINK)).toBe(
            `¡Hola! Te sumé en Expense Manager para que llevemos juntos los gastos que compartimos. Registrate con este link y ya te aparecen: ${LINK}`,
        );
    });

    it('arma el link de WhatsApp con el mensaje codificado', () => {
        const url = whatsAppShareUrl(LINK);
        expect(url.startsWith('https://wa.me/?text=')).toBe(true);
        expect(decodeURIComponent(url.slice('https://wa.me/?text='.length))).toBe(
            invitationShareText(LINK),
        );
    });

    it('saca el link de la entidad que se guarda', () => {
        const entity = { id: 1, invitation_url: LINK, pending_invitation: { email: 'a@b.com' } };
        expect(withoutInvitationUrl(entity)).toEqual({
            id: 1,
            pending_invitation: { email: 'a@b.com' },
        });
        expect(entity.invitation_url).toBe(LINK);
        expect(withoutInvitationUrl(null)).toBeNull();
    });
});
