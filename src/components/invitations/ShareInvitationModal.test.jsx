import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { buttonNamed } from '@/test/ui-helpers';
import { useInvitationStore } from '@/store/use-invitation-store';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { whatsAppShareUrl } from '@/utils/entity-invitation';
import ShareInvitationModal from './ShareInvitationModal';

const URL = 'https://expense.example/invitacion/abc';

beforeEach(() => {
    useInvitationStore.setState({ prompt: null, emailPrompt: null, share: null });
    useSnackbarStore.setState({ current: null });
});

describe('ShareInvitationModal', () => {
    it('ofrece WhatsApp con el mensaje y copia el link', async () => {
        const user = userEvent.setup();
        const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
        useInvitationStore.setState({ share: { email: 'ana@mail.com', url: URL } });
        render(<ShareInvitationModal />);

        const whatsApp = screen.getByRole('link', {
            name: new RegExp(`${t('invitation.whatsApp')}$`),
        });
        expect(whatsApp).toHaveAttribute('href', whatsAppShareUrl(URL));
        expect(whatsApp).toHaveAttribute('target', '_blank');
        expect(whatsApp).toHaveFocus();
        expect(screen.getByRole('dialog')).toHaveAccessibleName(t('invitation.shareTitle'));

        await user.click(buttonNamed('invitation.copyLink'));

        expect(writeText).toHaveBeenCalledWith(URL);
        expect(useSnackbarStore.getState().current?.message).toBe(t('invitation.linkCopied'));
    });

    it('se cierra con Escape', async () => {
        useInvitationStore.setState({ share: { email: 'ana@mail.com', url: URL } });
        render(<ShareInvitationModal />);

        await userEvent.setup().keyboard('{Escape}');

        expect(useInvitationStore.getState().share).toBeNull();
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});
