import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
});

const { t } = await import('@/i18n');
const { useEntitiesStore } = await import('@/store/use-entities-store');
const { useDialogStore } = await import('@/store/use-dialog-store');
const { acceptDialog, currentDialog } = await import('@/test/ui-helpers');
const { default: EntityPendingModal } = await import('./EntityPendingModal');
const { PendingKind } = await import('./EntityPendingBar');

const ENTITY = { id: 3, name: 'Cuenta Beto', linked_user_id: 7 };
const recibido = (id, name) => ({
    id,
    name,
    amount: 1500,
    currency_type: 'ARS',
    status: 'PENDING_APPROVAL',
    created_at: '2026-11-30T10:00:00Z',
    sender_id: 7,
    sender_name: 'Beto',
    suggested_entity_id: ENTITY.id,
});
const enviado = {
    id: 50,
    name: 'Cena',
    amount: 2000,
    currency_type: 'ARS',
    created_at: '2026-11-29T10:00:00Z',
    receiver_name: 'Beto',
};

function Harness({ kind, initialItems, shared, onResolved, onClose }) {
    const [items, setItems] = useState(initialItems);
    const remove = (id) => setItems((prev) => prev.filter((item) => item.id !== id));
    const liveShared = {
        ...shared,
        aprobar: async (...args) => {
            await shared.aprobar(...args);
            remove(args[0]);
        },
        rechazar: async (id) => {
            await shared.rechazar(id);
            remove(id);
        },
    };
    return (
        <MemoryRouter>
            <EntityPendingModal
                kind={kind}
                entityId={ENTITY.id}
                entityName={ENTITY.name}
                items={items}
                shared={liveShared}
                onResolved={onResolved}
                onClose={onClose}
            />
        </MemoryRouter>
    );
}

function renderModal({ kind = PendingKind.YOURS, items, shared = {} }) {
    const fullShared = {
        loadingActions: [],
        aprobar: vi.fn().mockResolvedValue(undefined),
        rechazar: vi.fn().mockResolvedValue(undefined),
        ...shared,
    };
    const onResolved = vi.fn();
    const onClose = vi.fn();
    render(
        <Harness
            kind={kind}
            initialItems={items}
            shared={fullShared}
            onResolved={onResolved}
            onClose={onClose}
        />,
    );
    return { shared: fullShared, onResolved, onClose };
}

const rowOf = (name) => screen.getByText(name).closest('li');
const buttonIn = (name, key) =>
    within(rowOf(name)).getByRole('button', { name: new RegExp(t(key)) });

beforeEach(() => {
    useEntitiesStore.setState({ entities: [ENTITY], loading: false });
    useDialogStore.setState({ current: null });
});

describe('EntityPendingModal', () => {
    it('muestra nombre, monto, quién lo creó y la fecha, con Aprobar y Rechazar en cada gasto', () => {
        renderModal({ items: [recibido(10, 'Heladera'), recibido(11, 'Luz')] });

        for (const name of ['Heladera', 'Luz']) {
            const row = within(rowOf(name));
            expect(row.getByText(/1\.500/)).toBeInTheDocument();
            expect(
                row.getByText(new RegExp(t('dashboard.createdBy', { name: 'Beto' }))),
            ).toBeInTheDocument();
            expect(
                row.getByRole('button', { name: new RegExp(t('compartidos.approve')) }),
            ).toBeInTheDocument();
            expect(
                row.getByRole('button', { name: new RegExp(t('compartidos.reject')) }),
            ).toBeInTheDocument();
        }
        expect(
            screen.getByRole('link', { name: new RegExp(t('dashboard.goToShared')) }),
        ).toHaveAttribute('href', '/app/compartidos?entidad=3');
    });

    it('los gastos que esperan a la otra persona no tienen botones', () => {
        renderModal({ kind: PendingKind.THEIRS, items: [enviado] });

        expect(
            screen.getByText(t('dashboard.awaitingResponseFrom', { name: 'Beto' })),
        ).toBeInTheDocument();
        expect(screen.getByText(new RegExp(t('dashboard.createdByYou')))).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: new RegExp(t('compartidos.approve')) }),
        ).toBeNull();
    });

    it('rechazar pide la confirmación de Compartidos y saca el gasto de la lista', async () => {
        const user = userEvent.setup();
        const { shared, onResolved } = renderModal({
            items: [recibido(10, 'Heladera'), recibido(11, 'Luz')],
        });

        await user.click(buttonIn('Heladera', 'compartidos.reject'));
        expect(currentDialog().message).toBe(
            t('shared.rejectConfirm', { name: 'Heladera', sender: 'Beto' }),
        );
        acceptDialog();

        await waitFor(() => expect(screen.queryByText('Heladera')).toBeNull());
        expect(shared.rechazar).toHaveBeenCalledWith(10);
        expect(onResolved).toHaveBeenCalled();
        expect(screen.getByText('Luz')).toBeInTheDocument();
    });

    it('aprobar usa el diálogo de Compartidos con esta entidad elegida y, sin pendientes, cierra', async () => {
        const user = userEvent.setup();
        const { shared, onClose } = renderModal({ items: [recibido(10, 'Heladera')] });

        await user.click(buttonIn('Heladera', 'compartidos.approve'));
        await screen.findByText(t('compartidos.approveSharedExpense'));
        const approveButtons = screen.getAllByRole('button', {
            name: new RegExp(t('compartidos.approve')),
        });
        await user.click(approveButtons.at(-1));

        await waitFor(() => expect(shared.aprobar).toHaveBeenCalledWith(10, ENTITY.id, null));
        await waitFor(() => expect(onClose).toHaveBeenCalled());
    });

    it('si la llamada falla el gasto queda en la lista para reintentar', async () => {
        const user = userEvent.setup();
        const { onResolved } = renderModal({
            items: [recibido(10, 'Heladera')],
            shared: { rechazar: vi.fn().mockRejectedValue(new Error('falló')) },
        });

        await user.click(buttonIn('Heladera', 'compartidos.reject'));
        acceptDialog();

        await waitFor(() => expect(currentDialog()).toBeNull());
        expect(screen.getByText('Heladera')).toBeInTheDocument();
        expect(onResolved).not.toHaveBeenCalled();
    });

    it('se cierra con la X, con Escape y tocando afuera', async () => {
        const user = userEvent.setup();
        const { onClose } = renderModal({ items: [recibido(10, 'Heladera')] });

        await user.click(screen.getByRole('button', { name: t('common.close') }));
        await user.keyboard('{Escape}');
        await user.pointer({ keys: '[MouseLeft]', target: screen.getByRole('dialog') });

        expect(onClose).toHaveBeenCalledTimes(3);
    });
});
