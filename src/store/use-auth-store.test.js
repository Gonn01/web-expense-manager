import axios, { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const storage = new Map();
vi.stubGlobal('localStorage', {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key),
});

const calls = [];
let answer;

axios.defaults.adapter = async (config) => {
    calls.push(config);
    const { status = 200, body } = answer;
    const response = { data: body, status, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('falló', 'ERR_BAD_RESPONSE', config, null, response);
    return response;
};

const loadStore = async () => {
    vi.resetModules();
    return (await import('@/store/use-auth-store')).default;
};

const USER = { id: 7, name: 'Ana' };

beforeEach(() => {
    storage.clear();
    calls.length = 0;
    answer = { body: { data: { user: USER, session_id: 'sesion-1' } } };
});

describe('sesión de la web', () => {
    it('guarda el identificador de sesión y nunca un token', async () => {
        const useAuth = await loadStore();

        await useAuth.getState().login({ email: 'a@test.com', password: 'secreta1' });

        expect(calls[0].headers['X-Web-Client']).toBe('1');
        expect(useAuth.getState()).toMatchObject({ user: USER, sessionId: 'sesion-1' });
        expect(Object.fromEntries(storage)).toEqual({
            user: JSON.stringify(USER),
            sessionId: 'sesion-1',
        });
    });

    it('recupera la sesión guardada al recargar', async () => {
        storage.set('user', JSON.stringify(USER));
        storage.set('sessionId', 'sesion-1');

        const useAuth = await loadStore();

        expect(useAuth.getState()).toMatchObject({ user: USER, sessionId: 'sesion-1' });
    });

    it('descarta la sesión anterior que guardaba el token', async () => {
        storage.set('user', JSON.stringify(USER));
        storage.set('token', 'jwt-viejo');

        const useAuth = await loadStore();

        expect(useAuth.getState()).toMatchObject({ user: null, sessionId: null });
        expect(storage.size).toBe(0);
    });

    it('cerrar sesión avisa a la API antes de limpiar el navegador', async () => {
        const useAuth = await loadStore();
        await useAuth.getState().login({});

        await useAuth.getState().signOut();

        expect(calls[1].url).toBe('/auth/logout');
        expect(calls[1].headers['X-Session-Id']).toBe('sesion-1');
        expect(useAuth.getState().user).toBeNull();
        expect(storage.size).toBe(0);
    });

    it('si la API no responde, la sesión sigue abierta', async () => {
        const useAuth = await loadStore();
        await useAuth.getState().login({});
        answer = { status: 500, body: {} };

        await expect(useAuth.getState().signOut()).rejects.toBeDefined();

        expect(useAuth.getState().sessionId).toBe('sesion-1');
        expect(storage.get('sessionId')).toBe('sesion-1');
    });

    it('no borra la sesión que abrió otra pestaña', async () => {
        const useAuth = await loadStore();
        await useAuth.getState().login({});
        storage.set('sessionId', 'sesion-2');

        useAuth.getState().logout();

        expect(useAuth.getState().user).toBeNull();
        expect(storage.get('sessionId')).toBe('sesion-2');
    });

    it('renovar la sesión reemplaza el identificador', async () => {
        const useAuth = await loadStore();
        await useAuth.getState().login({});

        useAuth.getState().replaceSession('sesion-2');

        expect(useAuth.getState().sessionId).toBe('sesion-2');
        expect(storage.get('sessionId')).toBe('sesion-2');
    });
});
