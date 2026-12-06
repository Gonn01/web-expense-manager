import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import Terminos from './Terminos';
import { TERMS_SECTIONS } from './utils/terms-sections.js';

const renderTerms = () =>
    render(
        <MemoryRouter initialEntries={['/terminos']}>
            <Routes>
                <Route path="/terminos" element={<Terminos />} />
                <Route path="/login" element={<p>login</p>} />
                <Route path="/privacidad" element={<p>privacidad</p>} />
                <Route path="/eliminar-cuenta" element={<p>eliminar-cuenta</p>} />
            </Routes>
        </MemoryRouter>,
    );

describe('Terminos', () => {
    it('muestra todas las secciones con sus puntos', () => {
        renderTerms();

        expect(screen.getByRole('heading', { name: t('terms.title') })).toBeInTheDocument();
        for (const { id, items } of TERMS_SECTIONS) {
            expect(
                screen.getByRole('heading', { name: t(`terms.sections.${id}.title`) }),
            ).toBeInTheDocument();
            for (const item of items) {
                expect(
                    screen.getByText(t(`terms.sections.${id}.items.${item}`)),
                ).toBeInTheDocument();
            }
        }
    });

    it('enlaza a la política de privacidad', async () => {
        const user = userEvent.setup();
        renderTerms();

        await user.click(screen.getByRole('link', { name: t('privacy.title') }));

        expect(screen.getByText('privacidad')).toBeInTheDocument();
    });

    it('enlaza a la baja de la cuenta', async () => {
        const user = userEvent.setup();
        renderTerms();

        await user.click(screen.getByRole('link', { name: t('accountDeletion.link') }));

        expect(screen.getByText('eliminar-cuenta')).toBeInTheDocument();
    });

    it('vuelve al login si se abrió directamente', async () => {
        const user = userEvent.setup();
        renderTerms();

        await user.click(screen.getByRole('button', { name: new RegExp(t('privacy.back')) }));

        expect(screen.getByText('login')).toBeInTheDocument();
    });
});
