import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { t } from '@/i18n';
import Privacidad from './Privacidad';
import { PRIVACY_SECTIONS } from './utils/privacy-sections.js';

const renderAt = (entries, index) =>
    render(
        <MemoryRouter initialEntries={entries} initialIndex={index}>
            <Routes>
                <Route path="/privacidad" element={<Privacidad />} />
                <Route path="/login" element={<p>login</p>} />
                <Route path="/app/configuracion" element={<p>configuracion</p>} />
            </Routes>
        </MemoryRouter>,
    );

describe('Privacidad', () => {
    it('muestra todas las secciones con sus puntos', () => {
        renderAt(['/privacidad'], 0);

        for (const { id, items } of PRIVACY_SECTIONS) {
            const heading = screen.getByRole('heading', {
                name: t(`privacy.sections.${id}.title`),
            });
            expect(heading).toBeInTheDocument();
            for (const item of items) {
                expect(
                    screen.getByText(t(`privacy.sections.${id}.items.${item}`)),
                ).toBeInTheDocument();
            }
        }
    });

    it('explica el uso del email invitado y cómo pedir su eliminación sin cuenta', () => {
        renderAt(['/privacidad'], 0);

        expect(
            screen.getByText(t('privacy.sections.retention.items.invitations')),
        ).toHaveTextContent(/90 días/);
        expect(screen.getByText(t('privacy.sections.rights.items.invited'))).toHaveTextContent(
            /sin necesidad de registrarte/,
        );
        expect(screen.getByText(t('privacy.sections.rights.items.authority'))).toHaveTextContent(
            /AAIP/,
        );
    });

    it('vuelve al login si se abrió directamente', async () => {
        const user = userEvent.setup();
        renderAt(['/privacidad'], 0);

        await user.click(screen.getByRole('button', { name: new RegExp(t('privacy.back')) }));

        expect(screen.getByText('login')).toBeInTheDocument();
    });
});
