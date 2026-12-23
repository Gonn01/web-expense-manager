import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import { InvitationLink } from '../utils/invitation-link';
import InvitationBanner from './InvitationBanner';

describe('InvitationBanner', () => {
    it('no muestra nada sin invitación o mientras carga', () => {
        const { container, rerender } = render(<InvitationBanner invitation={null} />);
        expect(container).toBeEmptyDOMElement();
        rerender(<InvitationBanner invitation={{ status: InvitationLink.LOADING }} />);
        expect(container).toBeEmptyDOMElement();
    });

    it('muestra quién invitó', () => {
        render(
            <InvitationBanner
                invitation={{
                    status: InvitationLink.VALID,
                    email: 'luz@mail.com',
                    inviter_name: 'Ana',
                }}
            />,
        );
        expect(screen.getByRole('status')).toHaveTextContent('Ana te invitó a Expense Manager');
    });

    it('avisa si el link venció o no existe', () => {
        render(<InvitationBanner invitation={{ status: InvitationLink.INVALID }} />);
        expect(screen.getByRole('status')).toHaveTextContent(t('invitation.invalidLink'));
    });
});
