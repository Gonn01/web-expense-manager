import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { useCategoriesStore } from '@/store/use-categories-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import NewExpenseModal from './NewExpenseModal';

const LINKED = { id: 7, name: 'Cuenta Ana', linked_user_id: 3, linked_user_name: 'Ana' };
const SINGLE = { id: 8, name: 'Banco', linked_user_id: null };

const notice = () => screen.queryByText(t('payment.newExpenseSharedNotice', { name: 'Ana' }));

describe('NewExpenseModal: aviso de gasto compartido', () => {
    beforeEach(() => {
        useEntitiesStore.setState({ entities: [LINKED, SINGLE], loading: false });
        useCategoriesStore.setState({ categories: [], loading: false });
    });

    it('aparece con una entidad vinculada que ya existía', () => {
        render(<NewExpenseModal defaultEntityId={7} onClose={vi.fn()} onSave={vi.fn()} />);
        expect(notice()).toBeInTheDocument();
    });

    it('no aparece con una entidad sin vincular', () => {
        render(<NewExpenseModal defaultEntityId={8} onClose={vi.fn()} onSave={vi.fn()} />);
        expect(notice()).not.toBeInTheDocument();
    });
});
