import { afterEach, describe, expect, it, vi } from 'vitest';
import middleware from './middleware.js';

const API = 'https://api.ejemplo.com/api';

const run = (headers = {}, url = 'https://web.ejemplo.com/api/gastos/5?after=3') =>
    middleware(new Request(url, { headers }));

const forwarded = (response, name) => response.headers.get(`x-middleware-request-${name}`);

afterEach(() => vi.unstubAllEnvs());

describe('middleware de Vercel', () => {
    it('reenvía /api a la API con su ruta y sus parámetros', () => {
        vi.stubEnv('VITE_API_BASE_URL', `${API}/`);

        const response = run({ cookie: '__Host-session=abc', 'x-session-id': 'sesion-1' });

        expect(response.headers.get('x-middleware-rewrite')).toBe(`${API}/gastos/5?after=3`);
        expect(forwarded(response, 'cookie')).toBe('__Host-session=abc');
        expect(forwarded(response, 'x-session-id')).toBe('sesion-1');
    });

    it('declara la IP real con el secreto y pisa la que mande el navegador', () => {
        vi.stubEnv('VITE_API_BASE_URL', API);
        vi.stubEnv('WEB_PROXY_SECRET', 'secreto');

        const response = run({
            'x-real-ip': '1.2.3.4',
            'x-web-client-ip': '6.6.6.6',
            'x-web-proxy-secret': 'inventado',
        });

        expect(forwarded(response, 'x-web-client-ip')).toBe('1.2.3.4');
        expect(forwarded(response, 'x-web-proxy-secret')).toBe('secreto');
    });

    it('sin secreto no declara ninguna IP', () => {
        vi.stubEnv('VITE_API_BASE_URL', API);
        vi.stubEnv('WEB_PROXY_SECRET', '');

        const response = run({ 'x-real-ip': '1.2.3.4', 'x-web-client-ip': '6.6.6.6' });

        expect(forwarded(response, 'x-web-client-ip')).toBeNull();
        expect(forwarded(response, 'x-web-proxy-secret')).toBeNull();
    });

    it('responde 503 si falta la dirección de la API', () => {
        vi.stubEnv('VITE_API_BASE_URL', '');

        expect(run().status).toBe(503);
    });
});
