import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { buttonNamed } from '@/test/ui-helpers';
import { PLAN_PAYMENT_ALIAS } from '@/utils/plan';
import { PlanCard } from './PlanCard';

const LIMITS = {
    entities: 10,
    active_expenses: 50,
    categories: 5,
    history_months: 3,
};
const USAGE = { entities: 1, active_expenses: 1, categories: 0 };
const referrals = (overrides = {}) => ({
    effective: 2,
    per_reward: 3,
    next_reward_at: 3,
    remaining: 1,
    bonus_until: null,
    banked_months: 0,
    ...overrides,
});

describe('PlanCard', () => {
    it('muestra el progreso hacia el próximo mes gratis', () => {
        render(<PlanCard isPaid={false} limits={LIMITS} usage={USAGE} referrals={referrals()} />);

        expect(screen.getByText('2 de 3 invitados para tu próximo mes gratis')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
        expect(screen.getByText(t('plan.howToUpgrade'))).toBeInTheDocument();
    });

    it('con premio vigente lo muestra como Pago por invitaciones, con la fecha', () => {
        render(
            <PlanCard
                isPaid
                bonus
                limits={null}
                usage={USAGE}
                referrals={referrals({
                    effective: 3,
                    next_reward_at: 6,
                    remaining: 3,
                    bonus_until: '2027-02-22T12:00:00Z',
                })}
            />,
        );

        expect(screen.getAllByText('Pago (por invitaciones)').length).toBeGreaterThan(0);
        expect(screen.getByText('Plan pago gratis hasta el 22/02/2027')).toBeInTheDocument();
        expect(screen.getByText('0 de 3 invitados para tu próximo mes gratis')).toBeInTheDocument();
        expect(screen.queryByText(t('plan.howToUpgrade'))).not.toBeInTheDocument();
    });

    it('en el plan Pago propio muestra los meses guardados', () => {
        render(
            <PlanCard
                isPaid
                limits={null}
                usage={USAGE}
                referrals={referrals({
                    effective: 6,
                    next_reward_at: 9,
                    remaining: 3,
                    banked_months: 2,
                })}
            />,
        );

        expect(screen.queryByText('Pago (por invitaciones)')).not.toBeInTheDocument();
        expect(
            screen.getByText('Tenés 2 meses de plan Pago guardados para cuando pases a Gratis'),
        ).toBeInTheDocument();
        expect(screen.queryByText(/Plan pago gratis hasta/)).not.toBeInTheDocument();
    });

    it('un solo mes guardado usa el singular', () => {
        render(
            <PlanCard
                isPaid
                limits={null}
                usage={USAGE}
                referrals={referrals({ banked_months: 1 })}
            />,
        );

        expect(
            screen.getByText('Tenés 1 mes de plan Pago guardado para cuando pases a Gratis'),
        ).toBeInTheDocument();
    });

    it('en Gratis muestra el alias para pagar el plan y lo copia', async () => {
        const user = userEvent.setup();
        const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
        render(<PlanCard isPaid={false} limits={LIMITS} usage={USAGE} referrals={null} />);

        expect(screen.getByText(PLAN_PAYMENT_ALIAS)).toBeInTheDocument();
        await user.click(buttonNamed('plan.copyAlias'));

        expect(writeText).toHaveBeenCalledWith(PLAN_PAYMENT_ALIAS);
    });

    it('en Pago no muestra el alias para pagar el plan', () => {
        render(<PlanCard isPaid limits={null} usage={USAGE} referrals={null} />);

        expect(screen.queryByText(PLAN_PAYMENT_ALIAS)).not.toBeInTheDocument();
    });

    it('sin datos del premio no muestra la sección', () => {
        render(<PlanCard isPaid={false} limits={LIMITS} usage={USAGE} referrals={null} />);

        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
});
