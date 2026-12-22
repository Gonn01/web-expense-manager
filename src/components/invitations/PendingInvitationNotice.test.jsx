import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { buttonNamed } from '@/test/ui-helpers';
import PendingInvitationNotice from './PendingInvitationNotice';

const INVITATION = { email: 'ana@mail.com', expires_at: '2027-03-22T12:00:00Z' };

const handlers = () => ({ onResend: vi.fn(), onChangeEmail: vi.fn(), onCancel: vi.fn() });

describe('PendingInvitationNotice', () => {
    it('no muestra nada sin invitación', () => {
        const { container } = render(<PendingInvitationNotice invitation={null} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('muestra el email y las tres acciones en el banner', async () => {
        const user = userEvent.setup();
        const actions = handlers();
        render(<PendingInvitationNotice invitation={INVITATION} {...actions} />);

        expect(screen.getByRole('status')).toHaveTextContent(
            'Invitación pendiente para ana@mail.com',
        );
        expect(screen.getByText(/^Vence el/)).toBeInTheDocument();

        await user.click(buttonNamed('invitation.resend'));
        await user.click(buttonNamed('invitation.changeEmail'));
        await user.click(buttonNamed('invitation.cancel'));

        expect(actions.onResend).toHaveBeenCalledTimes(1);
        expect(actions.onChangeEmail).toHaveBeenCalledTimes(1);
        expect(actions.onCancel).toHaveBeenCalledTimes(1);
    });

    it('bloquea las acciones mientras trabaja', () => {
        render(<PendingInvitationNotice invitation={INVITATION} busy {...handlers()} />);
        expect(buttonNamed('invitation.resend')).toBeDisabled();
        expect(buttonNamed('invitation.cancel')).toBeDisabled();
    });
});
