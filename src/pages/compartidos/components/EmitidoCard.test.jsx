import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { buttonNamed } from '@/test/ui-helpers';
import { t } from '@/i18n';
import EmitidoCard from './EmitidoCard';

const ITEM = {
    id: 20,
    name: 'Cena',
    amount: 300,
    currency_type: 'ARS',
    number_of_quotas: 3,
    copy_status: 'PENDING_APPROVAL',
    receiver_name: 'Beto',
    created_at: '2026-11-01T12:00:00Z',
};

const renderCard = (props) =>
    render(
        <EmitidoCard
            item={ITEM}
            onEditar={vi.fn()}
            onReintentar={vi.fn()}
            onDescartar={vi.fn()}
            {...props}
        />,
    );

describe('EmitidoCard', () => {
    it('un enviado pendiente se puede retirar y editar', async () => {
        const user = userEvent.setup();
        const onRetirar = vi.fn();
        const onEditar = vi.fn();
        renderCard({ onRetirar, onEditar });

        await user.click(buttonNamed('compartidos.withdrawExpense'));
        await user.click(buttonNamed('compartidos.editExpense'));

        expect(onRetirar).toHaveBeenCalledWith(ITEM);
        expect(onEditar).toHaveBeenCalledWith(ITEM);
    });

    it('un enviado rechazado se edita, se reintenta o se descarta, pero no se retira', () => {
        renderCard({ item: { ...ITEM, copy_status: 'REJECTED' }, onRetirar: vi.fn() });

        expect(buttonNamed('compartidos.editExpense')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', {
                name: new RegExp(`${t('compartidos.withdrawExpense')}$`),
            }),
        ).toBeNull();
        expect(buttonNamed('common.discard')).toBeInTheDocument();
    });
});
