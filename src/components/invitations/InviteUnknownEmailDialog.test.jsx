import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { buttonNamed } from '@/test/ui-helpers';
import { useInvitationStore } from '@/store/use-invitation-store';
import { InviteChoice } from '@/utils/entity-invitation';
import InviteUnknownEmailDialog from './InviteUnknownEmailDialog';

const store = () => useInvitationStore.getState();

beforeEach(() => {
    useInvitationStore.setState({ prompt: null, emailPrompt: null, share: null });
});

describe('InviteUnknownEmailDialog', () => {
    it('no muestra nada sin pregunta abierta', () => {
        render(<InviteUnknownEmailDialog />);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('pregunta con el email, enfoca Invitar y responde', async () => {
        render(<InviteUnknownEmailDialog />);
        const answer = store().ask({ email: 'ana@mail.com' });

        const dialog = await screen.findByRole('dialog');
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        expect(dialog).toHaveAccessibleDescription(
            'ana@mail.com todavía no usa Expense Manager. ¿Querés invitarlo?',
        );
        expect(buttonNamed('invitation.invite')).toHaveFocus();
        expect(buttonNamed('entity.createWithoutLinking')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Invitá solo a personas que conozcas. Usamos su email solo para vincular la entidad.',
            ),
        ).toBeInTheDocument();

        await userEvent.setup().click(buttonNamed('entity.createWithoutLinking'));

        await expect(answer).resolves.toBe(InviteChoice.CREATE);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('oculta Crear sin vincular cuando la entidad ya existe y Escape cancela', async () => {
        render(<InviteUnknownEmailDialog />);
        const answer = store().ask({ email: 'ana@mail.com', allowCreate: false });

        await screen.findByRole('dialog');
        expect(
            screen.queryByRole('button', { name: 'Crear sin vincular' }),
        ).not.toBeInTheDocument();

        await userEvent.setup().keyboard('{Escape}');

        await expect(answer).resolves.toBe(InviteChoice.CANCEL);
    });

    it('mantiene el foco dentro del diálogo con Tab', async () => {
        render(<InviteUnknownEmailDialog />);
        store().ask({ email: 'ana@mail.com' });
        await screen.findByRole('dialog');
        const user = userEvent.setup();

        await user.tab();
        expect(buttonNamed('common.cancel')).toHaveFocus();
        await user.tab({ shift: true });
        expect(buttonNamed('invitation.invite')).toHaveFocus();
    });
});
