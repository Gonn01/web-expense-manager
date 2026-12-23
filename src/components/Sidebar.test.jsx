import axios from 'axios';
import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const pusher = vi.hoisted(() => ({ subscribed: [], unsubscribed: [] }));

vi.mock('pusher-js', () => ({
    default: class {
        subscribe(name) {
            pusher.subscribed.push(name);
            return { bind: () => {}, unbind: () => {} };
        }

        unsubscribe(name) {
            pusher.unsubscribed.push(name);
        }
    },
}));

vi.stubEnv('VITE_PUSHER_KEY', 'key');
vi.stubEnv('VITE_PUSHER_CLUSTER', 'sa1');

axios.defaults.adapter = async (config) => ({
    data: { data: { items: [] } },
    status: 200,
    statusText: '',
    headers: {},
    config,
});

vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
}));

const { default: Sidebar } = await import('./Sidebar');
const { default: useAuth } = await import('@/store/use-auth-store');
const { useCompartidosStore } = await import('@/store/use-compartidos-store');
const { usePlanStore } = await import('@/store/use-plan-store');

beforeAll(() => {
    useAuth.setState({ user: { id: 1, name: 'Ana', plan: 'PAGO' }, sessionId: 's1' });
});

describe('Sidebar', () => {
    it('no vuelve a suscribirse al canal entre renders', async () => {
        render(
            <MemoryRouter>
                <Sidebar />
            </MemoryRouter>,
        );
        await act(async () => {});

        act(() => useCompartidosStore.getState().setPendingCount(3));
        act(() => usePlanStore.setState({ usage: { entities: 1 } }));
        await act(async () => {});

        expect(pusher.subscribed).toEqual(['private-notificaciones-1']);
        expect(pusher.unsubscribed).toEqual([]);
    });
});
