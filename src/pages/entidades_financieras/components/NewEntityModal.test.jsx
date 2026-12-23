import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { acceptDialog, currentDialog } from '@/test/ui-helpers';
import NewEntityModal from './NewEntityModal';

const LINK_ERROR = 'No se creó la entidad: motivo de prueba.';

const nameInput = () => screen.getByPlaceholderText(t('modals.eGGaliciaBankJohnSmithEtc'));
const emailInput = () => screen.getByPlaceholderText(t('common.eGJohnEmailCom'));
const button = (key) => screen.getByRole('button', { name: t(key) });

async function fillAndSave(user, onSave) {
    render(<NewEntityModal open onClose={vi.fn()} onSave={onSave} />);
    await user.click(nameInput());
    await user.paste('Banco');
    await user.click(emailInput());
    await user.paste('beto@test.com');
    await user.click(button('modals.saveEntity'));
}

describe('NewEntityModal', () => {
    it('con un email inválido muestra el error en el campo y no se cierra', async () => {
        const user = userEvent.setup();
        const onSave = vi.fn().mockResolvedValue({ emailError: t('entity.invalidEmail') });

        await fillAndSave(user, onSave);

        expect(screen.getByRole('alert')).toHaveTextContent('Ingresá un email válido');
        expect(emailInput()).toHaveAttribute('aria-invalid', 'true');
        expect(emailInput()).toHaveFocus();

        await user.type(emailInput(), 'x');

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('si el vínculo falla explica el motivo, no se cierra y no deja guardar igual', async () => {
        const user = userEvent.setup();
        const onSave = vi.fn().mockResolvedValue({ linkError: LINK_ERROR });

        await fillAndSave(user, onSave);

        expect(screen.getByRole('alert')).toHaveTextContent(LINK_ERROR);
        expect(nameInput()).toHaveValue('Banco');
        expect(emailInput()).toHaveValue('beto@test.com');
        expect(button('modals.saveEntity')).toBeDisabled();
        expect(onSave).toHaveBeenCalledTimes(1);
    });

    it('crear sin vincular es una decisión explícita y no manda el email', async () => {
        const user = userEvent.setup();
        const onSave = vi
            .fn()
            .mockResolvedValueOnce({ linkError: LINK_ERROR })
            .mockResolvedValueOnce({ created: true });

        await fillAndSave(user, onSave);
        await user.click(button('entity.createWithoutLinking'));

        expect(onSave).toHaveBeenLastCalledWith({ name: 'Banco', email: undefined });
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('usar otro email enfoca el campo y vincula con el nuevo usuario', async () => {
        const user = userEvent.setup();
        const onSave = vi
            .fn()
            .mockResolvedValueOnce({ linkError: LINK_ERROR })
            .mockResolvedValueOnce({ created: true });

        await fillAndSave(user, onSave);
        await user.click(button('entity.useAnotherEmail'));

        expect(emailInput()).toHaveFocus();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        await user.clear(emailInput());
        await user.click(emailInput());
        await user.paste('carla@test.com');
        await user.click(button('modals.saveEntity'));

        expect(onSave).toHaveBeenLastCalledWith({ name: 'Banco', email: 'carla@test.com' });
    });

    it('si cierra sin elegir ninguna salida no se crea nada', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const onSave = vi.fn().mockResolvedValue({ linkError: LINK_ERROR });
        render(<NewEntityModal open onClose={onClose} onSave={onSave} />);
        await user.click(nameInput());
        await user.paste('Banco');
        await user.click(emailInput());
        await user.paste('beto@test.com');
        await user.click(button('modals.saveEntity'));
        await screen.findByRole('alert');

        await user.click(button('common.cancel'));
        await waitFor(() => expect(currentDialog()).not.toBeNull());
        acceptDialog();

        await waitFor(() => expect(onClose).toHaveBeenCalled());
        expect(onSave).toHaveBeenCalledTimes(1);
    });
});
