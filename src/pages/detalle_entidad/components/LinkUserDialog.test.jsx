import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';
import LinkUserDialog from './LinkUserDialog';

const ENTITY = { id: 10, name: 'Banco' };

function renderDialog(onVincular) {
    render(
        <LinkUserDialog
            entity={ENTITY}
            dialog="link"
            onClose={vi.fn()}
            onVincular={onVincular}
            onDesvincular={vi.fn()}
        />,
    );
    return screen.getByPlaceholderText(t('common.eGJohnEmailCom'));
}

describe('LinkUserDialog', () => {
    it('con un email mal escrito avisa en el campo y no intenta vincular', async () => {
        const user = userEvent.setup();
        const onVincular = vi.fn();
        const input = renderDialog(onVincular);

        await user.type(input, 'juan@gmail');
        await user.click(screen.getByRole('button', { name: t('detalleEntidad.link') }));

        expect(screen.getByRole('alert')).toHaveTextContent('Ingresá un email válido');
        expect(onVincular).not.toHaveBeenCalled();
    });

    it('si la API responde VALIDATION_ERROR del email muestra el mismo aviso', async () => {
        const user = userEvent.setup();
        const onVincular = vi.fn().mockRejectedValue(
            Object.assign(new Error('Datos inválidos'), {
                code: ErrorCode.VALIDATION_ERROR,
                details: { field: 'email' },
            }),
        );
        const input = renderDialog(onVincular);

        await user.type(input, 'ana@mail.com');
        await user.click(screen.getByRole('button', { name: t('detalleEntidad.link') }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Ingresá un email válido');
        expect(onVincular).toHaveBeenCalledWith('ana@mail.com');
    });
});
