import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PendingInvitationExpenseNotice from './PendingInvitationExpenseNotice';

const INVITED = {
    id: 9,
    name: 'Luz',
    linked_user_id: null,
    pending_invitation: { email: 'luz@mail.com', expires_at: null },
};

describe('PendingInvitationExpenseNotice', () => {
    it('explica que el gasto se podrá compartir cuando acepten', () => {
        render(<PendingInvitationExpenseNotice entity={INVITED} />);
        expect(
            screen.getByText('Cuando Luz acepte la invitación vas a poder compartir este gasto.'),
        ).toBeInTheDocument();
    });

    it('no aparece sin invitación pendiente', () => {
        const { container, rerender } = render(
            <PendingInvitationExpenseNotice entity={{ ...INVITED, pending_invitation: null }} />,
        );
        expect(container).toBeEmptyDOMElement();
        rerender(<PendingInvitationExpenseNotice entity={{ ...INVITED, linked_user_id: 3 }} />);
        expect(container).toBeEmptyDOMElement();
        rerender(<PendingInvitationExpenseNotice entity={undefined} />);
        expect(container).toBeEmptyDOMElement();
    });
});
