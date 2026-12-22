import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import RegisterForm from './RegisterForm';

function StatefulForm({ onSubmit }) {
    const [termsAccepted, setTermsAccepted] = useState(false);
    return (
        <RegisterForm
            loading={false}
            error=""
            termsAccepted={termsAccepted}
            onTermsChange={setTermsAccepted}
            onErrorClear={() => {}}
            onSubmit={onSubmit}
        />
    );
}

const renderForm = (onSubmit = vi.fn()) =>
    render(
        <MemoryRouter>
            <StatefulForm onSubmit={onSubmit} />
        </MemoryRouter>,
    );

describe('RegisterForm', () => {
    it('precarga el email de la invitación', () => {
        render(
            <MemoryRouter>
                <RegisterForm
                    loading={false}
                    error=""
                    termsAccepted={false}
                    onTermsChange={() => {}}
                    onErrorClear={() => {}}
                    onSubmit={vi.fn()}
                    initialEmail="ana@mail.com"
                />
            </MemoryRouter>,
        );

        expect(screen.getByDisplayValue('ana@mail.com')).toBeInTheDocument();
    });

    it('no deja registrarse sin aceptar los términos', () => {
        renderForm();

        expect(screen.getByRole('checkbox')).not.toBeChecked();
        expect(screen.getByRole('button', { name: t('auth.signUp') })).toBeDisabled();
    });

    it('habilita el registro al aceptar los términos', async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        const { container } = renderForm(onSubmit);

        await user.type(screen.getByPlaceholderText(t('auth.eGJohnSmith')), 'Ana');
        await user.type(screen.getByPlaceholderText(t('common.eGJohnEmailCom')), 'ana@mail.com');
        await user.type(container.querySelector('input[type="password"]'), 'secreta1');
        await user.click(screen.getByRole('checkbox'));
        await user.click(screen.getByRole('button', { name: t('auth.signUp') }));

        expect(onSubmit).toHaveBeenCalledWith({
            name: 'Ana',
            email: 'ana@mail.com',
            password: 'secreta1',
        });
    });

    it('enlaza a los términos y a la política de privacidad', () => {
        renderForm();

        expect(screen.getByRole('link', { name: 'términos y condiciones' })).toHaveAttribute(
            'href',
            '/terminos',
        );
        expect(screen.getByRole('link', { name: 'política de privacidad' })).toHaveAttribute(
            'href',
            '/privacidad',
        );
    });
});
