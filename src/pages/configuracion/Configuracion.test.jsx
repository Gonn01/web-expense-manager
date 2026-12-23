import axios from 'axios';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const PLAN = {
    plan: 'PAGO',
    bonus: false,
    limits: null,
    usage: { entities: 1, active_expenses: 1, categories: 0 },
    referrals: {
        effective: 2,
        per_reward: 3,
        next_reward_at: 3,
        remaining: 1,
        bonus_until: null,
        banked_months: 0,
    },
};

let planResponse = PLAN;

axios.defaults.adapter = async (config) => {
    const body = config.url === '/user/plan' ? { data: planResponse } : { data: {} };
    return { data: body, status: 200, statusText: '', headers: {}, config };
};

vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
}));

const { default: Configuracion } = await import('./Configuracion');
const { default: useAuth } = await import('@/store/use-auth-store');
const { usePlanStore } = await import('@/store/use-plan-store');

const renderPage = () =>
    render(
        <MemoryRouter>
            <Configuracion />
        </MemoryRouter>,
    );

beforeEach(() => {
    planResponse = PLAN;
    usePlanStore.setState({ sessionId: null, plan: null, bonus: false, referrals: null });
    useAuth.setState({ user: { id: 1, name: 'Ana', plan: 'PAGO' }, sessionId: 's1' });
});

describe('Configuracion', () => {
    it('muestra el premio por invitaciones con lo que trae el plan', async () => {
        renderPage();

        expect(
            await screen.findByText('2 de 3 invitados para tu próximo mes gratis'),
        ).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
    });

    it('con un premio vigente muestra el plan como Pago por invitaciones', async () => {
        planResponse = {
            ...PLAN,
            bonus: true,
            referrals: {
                ...PLAN.referrals,
                effective: 3,
                remaining: 3,
                bonus_until: '2027-02-22T12:00:00Z',
            },
        };

        renderPage();

        expect(await screen.findByText('Plan pago gratis hasta el 22/02/2027')).toBeInTheDocument();
        expect(screen.getAllByText('Pago (por invitaciones)').length).toBeGreaterThan(0);
    });
});
