import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { useCategoriesStore } from '@/store/use-categories-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import NewExpenseModal from './NewExpenseModal';

const LINKED = { id: 7, name: 'Cuenta Ana', linked_user_id: 3, linked_user_name: 'Ana' };
const SINGLE = { id: 8, name: 'Banco', linked_user_id: null };
const INVITED = {
    id: 9,
    name: 'Luz',
    linked_user_id: null,
    pending_invitation: { email: 'luz@mail.com', expires_at: '2027-03-22T12:00:00Z' },
};

const invitationNotice = (entity) =>
    screen.queryByText(t('payment.pendingInvitationExpenseNotice', { entity }));

const notice = () => screen.queryByText(t('payment.newExpenseSharedNotice', { name: 'Ana' }));

describe('NewExpenseModal: aviso de gasto compartido', () => {
    beforeEach(() => {
        useEntitiesStore.setState({ entities: [LINKED, SINGLE, INVITED], loading: false });
        useCategoriesStore.setState({ categories: [], loading: false });
    });

    it('aparece con una entidad vinculada que ya existía', () => {
        render(<NewExpenseModal defaultEntityId={7} onClose={vi.fn()} onSave={vi.fn()} />);
        expect(notice()).toBeInTheDocument();
    });

    it('no aparece con una entidad sin vincular', () => {
        render(<NewExpenseModal defaultEntityId={8} onClose={vi.fn()} onSave={vi.fn()} />);
        expect(notice()).not.toBeInTheDocument();
        expect(invitationNotice('Banco')).not.toBeInTheDocument();
    });

    it('avisa que se va a poder compartir cuando acepten la invitación', () => {
        render(<NewExpenseModal defaultEntityId={9} onClose={vi.fn()} onSave={vi.fn()} />);
        expect(invitationNotice('Luz')).toBeInTheDocument();
        expect(notice()).not.toBeInTheDocument();
    });
});
