import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import { buttonNamed } from '@/test/ui-helpers';
import { useInvitationStore } from '@/store/use-invitation-store';
import InvitationEmailDialog from './InvitationEmailDialog';

beforeEach(() => {
    useInvitationStore.setState({ prompt: null, emailPrompt: null, share: null });
});

describe('InvitationEmailDialog', () => {
    it('precarga el email y solo deja guardar uno distinto', async () => {
        const user = userEvent.setup();
        render(<InvitationEmailDialog />);
        const answer = useInvitationStore.getState().askEmail({ initialEmail: 'ana@mail.com' });

        const input = await screen.findByLabelText(t('invitation.emailLabel'));
        expect(input).toHaveValue('ana@mail.com');
        expect(input).toHaveFocus();
        expect(buttonNamed('invitation.invite')).toBeDisabled();
        expect(screen.getByText(t('invitation.privacyNotice'))).toBeInTheDocument();

        await user.clear(input);
        await user.type(input, 'luz@mail.com{Enter}');

        await expect(answer).resolves.toBe('luz@mail.com');
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('no acepta un email mal escrito', async () => {
        const user = userEvent.setup();
        render(<InvitationEmailDialog />);
        useInvitationStore.getState().askEmail({ initialEmail: 'ana@mail.com' });

        const input = await screen.findByLabelText(t('invitation.emailLabel'));
        await user.clear(input);
        await user.type(input, 'juan@gmail{Enter}');

        expect(screen.getByRole('alert')).toHaveTextContent('Ingresá un email válido');
        expect(useInvitationStore.getState().emailPrompt).not.toBeNull();
    });

    it('Cancelar resuelve null', async () => {
        render(<InvitationEmailDialog />);
        const answer = useInvitationStore.getState().askEmail({ initialEmail: 'ana@mail.com' });
        await screen.findByRole('dialog');

        await userEvent.setup().click(buttonNamed('common.cancel'));

        await expect(answer).resolves.toBeNull();
    });
});
