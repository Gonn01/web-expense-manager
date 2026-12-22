import axios, { AxiosError } from 'axios';
import { renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorCode } from '@/utils/error-codes';

const routes = new Map();

axios.defaults.adapter = async (config) => {
    const route = routes.get(`${config.method} ${config.url}`);
    if (!route) throw new Error(`Ruta sin respuesta de test: ${config.url}`);
    const { body, status } = route;
    const response = { data: body, status, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('falló', 'ERR_BAD_RESPONSE', config, null, response);
    return response;
};

vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
});

const { InvitationLink } = await import('../utils/invitation-link');
const { useRegisterData } = await import('./use-register-data');

const renderAt = (path) =>
    renderHook(() => useRegisterData(), {
        wrapper: ({ children }) => (
            <MemoryRouter initialEntries={[path]}>
                <Routes>
                    <Route path="/register" element={children} />
                    <Route path="/invitacion/:token" element={children} />
                </Routes>
            </MemoryRouter>
        ),
    });

beforeEach(() => routes.clear());

describe('useRegisterData', () => {
    it('sin token no busca invitación', () => {
        const { result } = renderAt('/register');
        expect(result.current.invitation).toBeNull();
    });

    it('trae la invitación vigente del token', async () => {
        routes.set('get /invitaciones/tok-1', {
            status: 200,
            body: { data: { email: 'luz@mail.com', inviter_name: 'Ana', expires_at: null } },
        });

        const { result } = renderAt('/invitacion/tok-1');
        expect(result.current.invitation.status).toBe(InvitationLink.LOADING);

        await waitFor(() =>
            expect(result.current.invitation).toMatchObject({
                status: InvitationLink.VALID,
                email: 'luz@mail.com',
                inviter_name: 'Ana',
            }),
        );
    });

    it('marca inválido un link vencido', async () => {
        routes.set('get /invitaciones/tok-2', {
            status: 410,
            body: { error: 'vencida', code: ErrorCode.INVITATION_EXPIRED },
        });

        const { result } = renderAt('/invitacion/tok-2');

        await waitFor(() => expect(result.current.invitation.status).toBe(InvitationLink.INVALID));
    });
});
