import { ipAddress } from '@vercel/functions/headers';
import { rewrite } from '@vercel/functions/middleware';

const API_PREFIX = '/api';
const PROXY_SECRET_HEADER = 'x-web-proxy-secret';
const CLIENT_IP_HEADER = 'x-web-client-ip';

export const config = { matcher: '/api/:path*' };

export default function middleware(request) {
    const apiBaseUrl = process.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
    if (!apiBaseUrl) {
        return Response.json({ error: 'Falta configurar VITE_API_BASE_URL' }, { status: 503 });
    }

    const { pathname, search } = new URL(request.url);
    const headers = new Headers(request.headers);
    headers.delete(PROXY_SECRET_HEADER);
    headers.delete(CLIENT_IP_HEADER);

    const clientIp = ipAddress(request);
    if (process.env.WEB_PROXY_SECRET && clientIp) {
        headers.set(PROXY_SECRET_HEADER, process.env.WEB_PROXY_SECRET);
        headers.set(CLIENT_IP_HEADER, clientIp);
    }

    return rewrite(`${apiBaseUrl}${pathname.slice(API_PREFIX.length)}${search}`, {
        request: { headers },
    });
}
