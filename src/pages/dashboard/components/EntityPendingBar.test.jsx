import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import EntityPendingBar, { PendingKind } from './EntityPendingBar';

const viewMoreButtons = () => screen.queryAllByRole('button', { name: t('dashboard.viewMore') });

describe('EntityPendingBar', () => {
    it('sin pendientes no muestra nada', () => {
        const { container } = render(
            <EntityPendingBar yoursCount={0} theirsCount={0} onViewMore={vi.fn()} />,
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('solo pendientes tuyos: una barra con la cantidad y Ver más', () => {
        render(<EntityPendingBar yoursCount={3} theirsCount={0} onViewMore={vi.fn()} />);

        expect(screen.getByText('3 gastos para responder')).toBeInTheDocument();
        expect(viewMoreButtons()).toHaveLength(1);
    });

    it('solo de la otra persona: una barra con la explicación de los balances', () => {
        render(<EntityPendingBar yoursCount={0} theirsCount={1} onViewMore={vi.fn()} />);

        expect(screen.getByText('1 gasto esperando respuesta')).toBeInTheDocument();
        expect(screen.getByText(t('dashboard.theOtherPersonHasnTAcceptedIt'))).toBeInTheDocument();
        expect(viewMoreButtons()).toHaveLength(1);
    });

    it('de los dos lados: barra dividida con un Ver más por mitad y sin la explicación', () => {
        render(
            <EntityPendingBar
                yoursCount={1}
                theirsCount={2}
                counterparty="Beto"
                onViewMore={vi.fn()}
            />,
        );

        expect(screen.getByText('1 pendiente tuyo')).toBeInTheDocument();
        expect(screen.getByText('2 esperando a Beto')).toBeInTheDocument();
        expect(screen.queryByText(t('dashboard.theOtherPersonHasnTAcceptedThem'))).toBeNull();
        expect(viewMoreButtons()).toHaveLength(2);
    });

    it('cada Ver más abre su grupo', async () => {
        const user = userEvent.setup();
        const onViewMore = vi.fn();
        render(
            <EntityPendingBar
                yoursCount={2}
                theirsCount={1}
                counterparty="Beto"
                onViewMore={onViewMore}
            />,
        );

        const [yours, theirs] = viewMoreButtons();
        await user.click(yours);
        await user.click(theirs);

        expect(onViewMore.mock.calls).toEqual([[PendingKind.YOURS], [PendingKind.THEIRS]]);
    });

    it('los textos no son enlaces', () => {
        render(
            <EntityPendingBar
                yoursCount={1}
                theirsCount={1}
                counterparty="Beto"
                onViewMore={vi.fn()}
            />,
        );

        expect(screen.queryByRole('link')).toBeNull();
        expect(screen.getByText('1 pendiente tuyo').closest('button')).toBeNull();
    });
});
