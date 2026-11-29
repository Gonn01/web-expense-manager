import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import EliminarCuentaDialog from './EliminarCuentaDialog';

const button = (key) => screen.getByRole('button', { name: t(`configuracion.${key}`) });

const renderDialog = (props = {}) => {
    const handlers = { onSubmit: vi.fn(), onCancel: vi.fn() };
    render(
        <EliminarCuentaDialog
            open
            loading={false}
            hasPassword
            googleAvailable
            {...handlers}
            {...props}
        />,
    );
    return handlers;
};

describe('EliminarCuentaDialog', () => {
    it('no muestra nada cerrado', () => {
        renderDialog({ open: false });

        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('con contraseña no deja confirmar hasta escribirla y la envía', async () => {
        const user = userEvent.setup();
        const { onSubmit } = renderDialog();

        expect(button('deleteAccountConfirm')).toBeDisabled();

        await user.type(screen.getByLabelText(t('configuracion.passwordCurrent')), 'secreta');
        await user.click(button('deleteAccountConfirm'));

        expect(onSubmit).toHaveBeenCalledWith('secreta');
    });

    it('una cuenta solo con Google confirma volviendo a iniciar sesión, sin contraseña', async () => {
        const user = userEvent.setup();
        const { onSubmit } = renderDialog({ hasPassword: false });

        expect(screen.queryByLabelText(t('configuracion.passwordCurrent'))).not.toBeInTheDocument();
        expect(screen.getByText(t('configuracion.deleteAccountGoogleHint'))).toBeInTheDocument();

        await user.click(button('deleteAccountGoogleConfirm'));

        expect(onSubmit).toHaveBeenCalledWith(undefined);
    });

    it('sin Google disponible en la web no deja confirmar una cuenta de Google', () => {
        renderDialog({ hasPassword: false, googleAvailable: false });

        expect(
            screen.getByText(t('configuracion.deleteAccountGoogleUnavailable')),
        ).toBeInTheDocument();
        expect(button('deleteAccountGoogleConfirm')).toBeDisabled();
    });

    it('cancelar cierra sin eliminar', async () => {
        const user = userEvent.setup();
        const { onSubmit, onCancel } = renderDialog();

        await user.click(screen.getByRole('button', { name: t('common.cancel') }));

        expect(onCancel).toHaveBeenCalled();
        expect(onSubmit).not.toHaveBeenCalled();
    });
});
