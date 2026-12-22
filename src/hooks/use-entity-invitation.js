import { useCallback, useState } from 'react';
import { cancelEntityInvitation, inviteEntityUser, resendEntityInvitation } from '@/services/api';
import useAuth from '@/store/use-auth-store';
import { useDialogStore } from '@/store/use-dialog-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import { useInvitationStore } from '@/store/use-invitation-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { t } from '@/i18n';

export function useEntityInvitation(onChange) {
    const sessionId = useAuth((s) => s.sessionId);
    const [busyId, setBusyId] = useState(null);

    const apply = useCallback(
        (entityId, pendingInvitation) => {
            useEntitiesStore.getState().updateEntity(entityId, {
                pending_invitation: pendingInvitation,
            });
            onChange?.(entityId, pendingInvitation);
        },
        [onChange],
    );

    const run = useCallback(
        async (entityId, request) => {
            setBusyId(entityId);
            try {
                const result = await request();
                apply(entityId, result.pending_invitation);
                useInvitationStore.getState().openShare({
                    email: result.pending_invitation.email,
                    url: result.invitation_url,
                });
                return result;
            } catch (err) {
                console.error('Error con la invitación', err);
                return null;
            } finally {
                setBusyId(null);
            }
        },
        [apply],
    );

    const invite = useCallback(
        (entityId, email) => run(entityId, () => inviteEntityUser(entityId, email, sessionId)),
        [run, sessionId],
    );

    const resend = useCallback(
        (entity) => run(entity.id, () => resendEntityInvitation(entity.id, sessionId)),
        [run, sessionId],
    );

    const changeEmail = useCallback(
        async (entity) => {
            const email = await useInvitationStore.getState().askEmail({
                initialEmail: entity.pending_invitation?.email ?? '',
            });
            if (!email) return null;
            return invite(entity.id, email);
        },
        [invite],
    );

    const cancel = useCallback(
        (entity) =>
            useDialogStore.getState().confirm({
                title: t('invitation.cancelConfirmTitle'),
                message: t('invitation.cancelConfirmMessage', {
                    email: entity.pending_invitation?.email ?? '',
                }),
                tone: 'warning',
                confirmLabel: t('invitation.cancel'),
                cancelLabel: t('invitation.keep'),
                onConfirm: async () => {
                    await cancelEntityInvitation(entity.id, sessionId);
                    apply(entity.id, null);
                    useSnackbarStore.getState().show(t('invitation.cancelled'), 'success');
                },
            }),
        [apply, sessionId],
    );

    return { invite, resend, changeEmail, cancel, busyId };
}
