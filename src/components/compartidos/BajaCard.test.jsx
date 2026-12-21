import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { buttonNamed } from '@/test/ui-helpers';
import BajaCard from './BajaCard';

const GASTO = {
    id: '5',
    event: 'compartido.desvinculado',
    actor_name: 'Ana',
    gasto_name: 'Cena',
    confirmed_payments: 1,
    created_at: '2026-11-01T12:00:00Z',
};

describe('BajaCard', () => {
    it.each([
        ['notifications.deleteTooYes', true],
        ['notifications.deleteTooNo', false],
    ])('responde %s', async (button, eliminar) => {
        const onResponder = vi.fn();
        render(<BajaCard baja={GASTO} onResponder={onResponder} />);

        expect(
            screen.getByText(/Ana eliminó el gasto compartido "Cena".*quedaron confirmados/),
        ).toBeInTheDocument();
        await userEvent.setup().click(buttonNamed(button));

        expect(onResponder).toHaveBeenCalledWith(GASTO, eliminar);
    });

    it('pregunta por la entidad y bloquea los dos botones mientras responde', () => {
        render(
            <BajaCard
                baja={{
                    id: '6',
                    event: 'entidad.eliminada',
                    actor_name: 'Ana',
                    entity_name: 'Casa',
                }}
                loading={{ kind: 'eliminar' }}
                onResponder={vi.fn()}
            />,
        );

        expect(screen.getByText(/eliminar también tu entidad "Casa"/)).toBeInTheDocument();
        expect(buttonNamed('notifications.deleteTooYes')).toBeDisabled();
        expect(buttonNamed('notifications.deleteTooNo')).toBeDisabled();
    });
});
