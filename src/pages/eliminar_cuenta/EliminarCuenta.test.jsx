import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import EliminarCuenta from './EliminarCuenta';
import { ACCOUNT_DELETION_SECTIONS } from './utils/account-deletion-sections.js';

const renderPage = () =>
    render(
        <MemoryRouter initialEntries={['/eliminar-cuenta']}>
            <Routes>
                <Route path="/eliminar-cuenta" element={<EliminarCuenta />} />
                <Route path="/login" element={<p>login</p>} />
                <Route path="/privacidad" element={<p>privacidad</p>} />
            </Routes>
        </MemoryRouter>,
    );

describe('EliminarCuenta', () => {
    it('nombra la aplicación y muestra todas las secciones con sus puntos', () => {
        renderPage();

        expect(
            screen.getByRole('heading', { name: t('accountDeletion.title') }),
        ).toBeInTheDocument();
        for (const { id, items } of ACCOUNT_DELETION_SECTIONS) {
            expect(
                screen.getByRole('heading', { name: t(`accountDeletion.sections.${id}.title`) }),
            ).toBeInTheDocument();
            for (const item of items) {
                expect(
                    screen.getByText(t(`accountDeletion.sections.${id}.items.${item}`)),
                ).toBeInTheDocument();
            }
        }
    });

    it('enlaza la política de privacidad', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click(screen.getByRole('link', { name: t('privacy.title') }));

        expect(screen.getByText('privacidad')).toBeInTheDocument();
    });

    it('vuelve al login si se abrió directamente', async () => {
        const user = userEvent.setup();
        renderPage();

        await user.click(screen.getByRole('button', { name: new RegExp(t('privacy.back')) }));

        expect(screen.getByText('login')).toBeInTheDocument();
    });
});
