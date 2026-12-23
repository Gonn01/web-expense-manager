import axios, { AxiosError } from 'axios';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

const routes = new Map();
const calls = [];

axios.defaults.adapter = async (config) => {
    const key = `${config.method} ${config.url}`;
    calls.push({ key, body: config.data ? JSON.parse(config.data) : null });
    const route = routes.get(key);
    if (!route) throw new Error(`Ruta sin respuesta de test: ${key}`);
    const { body, status = 200 } = route;
    const response = { data: body, status, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('falló', 'ERR_BAD_RESPONSE', config, null, response);
    return response;
};

vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
});

const { useEntityInvitation } = await import('./use-entity-invitation');
const { default: useAuth } = await import('@/store/use-auth-store');
const { useDialogStore } = await import('@/store/use-dialog-store');
const { useEntitiesStore } = await import('@/store/use-entities-store');
const { useInvitationStore } = await import('@/store/use-invitation-store');
const { useSnackbarStore } = await import('@/store/use-snackbar-store');

const PENDING = { email: 'luz@mail.com', expires_at: '2027-03-22T12:00:00Z' };
const ISSUED = { data: { pending_invitation: PENDING, invitation_url: 'https://x/invitacion/t' } };
const ENTITY = { id: 7, name: 'Luz', pending_invitation: { email: 'old@mail.com' } };
const URL_BASE = '/entidades-financieras/7/invitacion';

beforeEach(() => {
    routes.clear();
    calls.length = 0;
    vi.spyOn(console, 'error').mockImplementation(() => {});
    useAuth.setState({ sessionId: 'sesion-1' });
    useEntitiesStore.setState({ entities: [{ ...ENTITY }] });
    useInvitationStore.setState({ prompt: null, emailPrompt: null, share: null });
    useDialogStore.setState({ current: null });
    useSnackbarStore.setState({ current: null });
});

describe('useEntityInvitation', () => {
    it('invita, actualiza la entidad y abre el modal para compartir', async () => {
        routes.set(`post ${URL_BASE}`, { body: ISSUED });
        const onChange = vi.fn();
        const { result } = renderHook(() => useEntityInvitation(onChange));

        await act(() => result.current.invite(7, 'luz@mail.com'));

        expect(calls[0].body).toEqual({ email: 'luz@mail.com' });
        expect(onChange).toHaveBeenCalledWith(7, PENDING);
        expect(useEntitiesStore.getState().entities[0].pending_invitation).toEqual(PENDING);
        expect(useInvitationStore.getState().share).toEqual({
            email: 'luz@mail.com',
            url: 'https://x/invitacion/t',
        });
    });

    it('reenvía con un link nuevo', async () => {
        routes.set(`post ${URL_BASE}/reenviar`, { body: ISSUED });
        const { result } = renderHook(() => useEntityInvitation());

        await act(() => result.current.resend(ENTITY));

        expect(calls.map((c) => c.key)).toEqual([`post ${URL_BASE}/reenviar`]);
        expect(useInvitationStore.getState().share?.url).toBe('https://x/invitacion/t');
    });

    it('cambia el email invitando de nuevo, y no hace nada si se cancela', async () => {
        routes.set(`post ${URL_BASE}`, { body: ISSUED });
        const { result } = renderHook(() => useEntityInvitation());

        let pending;
        act(() => {
            pending = result.current.changeEmail(ENTITY);
        });
        expect(useInvitationStore.getState().emailPrompt?.initialEmail).toBe('old@mail.com');
        await act(async () => {
            useInvitationStore.getState().answerEmail('luz@mail.com');
            await pending;
        });
        expect(calls[0].body).toEqual({ email: 'luz@mail.com' });

        act(() => {
            pending = result.current.changeEmail(ENTITY);
        });
        await act(async () => {
            useInvitationStore.getState().answerEmail(null);
            await pending;
        });
        expect(calls).toHaveLength(1);
    });

    it('cancela con el modal propio y limpia la invitación', async () => {
        routes.set(`delete ${URL_BASE}`, { body: { data: null } });
        const onChange = vi.fn();
        const { result } = renderHook(() => useEntityInvitation(onChange));

        let confirmed;
        act(() => {
            confirmed = result.current.cancel(ENTITY);
        });
        expect(useDialogStore.getState().current).toMatchObject({
            kind: 'confirm',
            title: t('invitation.cancelConfirmTitle'),
            message: t('invitation.cancelConfirmMessage', { email: 'old@mail.com' }),
        });
        await act(async () => {
            await useDialogStore.getState().accept();
            await confirmed;
        });

        expect(onChange).toHaveBeenCalledWith(7, null);
        expect(useEntitiesStore.getState().entities[0].pending_invitation).toBeNull();
        expect(useSnackbarStore.getState().current?.message).toBe(t('invitation.cancelled'));
    });

    it('si la API falla no toca la entidad', async () => {
        routes.set(`post ${URL_BASE}`, {
            status: 409,
            body: { error: 'ya pendiente', code: ErrorCode.INVITATION_ALREADY_PENDING },
        });
        const onChange = vi.fn();
        const { result } = renderHook(() => useEntityInvitation(onChange));

        let value;
        await act(async () => {
            value = await result.current.invite(7, 'luz@mail.com');
        });

        expect(value).toBeNull();
        expect(onChange).not.toHaveBeenCalled();
        expect(useInvitationStore.getState().share).toBeNull();
    });
});
