import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import EntityCard from './EntityCard';

const ENTITY = {
    id: 7,
    name: 'Carlos',
    cantidad: 1,
    linked_user_id: null,
    pending_invitation: { email: 'carlos@mail.com', expires_at: '2027-03-22T12:00:00Z' },
};

describe('EntityCard', () => {
    it('con una invitación pendiente solo la indica, sin acciones', () => {
        render(<EntityCard entity={ENTITY} />);

        expect(screen.getByText(t('invitation.pending'))).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: t('invitation.resend') }),
        ).not.toBeInTheDocument();
        expect(screen.queryByText(t('invitation.cancel'))).not.toBeInTheDocument();
    });

    it('sin invitación pendiente no muestra el aviso', () => {
        render(<EntityCard entity={{ ...ENTITY, pending_invitation: null }} />);

        expect(screen.queryByText(t('invitation.pending'))).not.toBeInTheDocument();
    });
});
