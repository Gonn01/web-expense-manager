import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import { buttonNamed } from '@/test/ui-helpers';
import { formatMoney } from '@/utils/format-money';
import ConfirmInstallmentPaymentModal from './ConfirmPaymentModal';

const gasto = {
    id: 1,
    name: 'Heladera',
    type: 'EGRESO',
    currency_type: 'ARS',
    fixed_expense: false,
    number_of_quotas: 6,
    payed_quotas: 2,
    pending_quotas: 1,
    amount: 600,
    amount_per_quota: 100,
};

function renderModal(props) {
    const onConfirm = vi.fn();
    render(
        <ConfirmInstallmentPaymentModal
            open
            onCancel={vi.fn()}
            onConfirm={onConfirm}
            entityName="Banco"
            items={[gasto]}
            settlementActive={false}
            allowComment
            {...props}
        />,
    );
    return onConfirm;
}

const quotasInput = () => screen.getByRole('spinbutton');
const confirmButton = () => buttonNamed('modals.confirmPayment');

describe('ConfirmPaymentModal: varias cuotas', () => {
    it('paga varias cuotas sin pasar de las que quedan libres', async () => {
        const user = userEvent.setup();
        const onConfirm = renderModal({ allowMultipleQuotas: true });

        const more = screen.getByRole('button', { name: t('payment.moreQuotas') });
        await user.click(more);
        await user.click(more);
        await user.click(more);

        expect(quotasInput()).toHaveValue(3);
        expect(more).toBeDisabled();
        expect(document.body.textContent).toContain(formatMoney(300, 'ARS'));

        await user.click(confirmButton());
        expect(onConfirm).toHaveBeenCalledWith([gasto], {
            comment: null,
            quotas: 3,
            amount: null,
            amounts: {},
        });
    });

    it('sin allowMultipleQuotas no muestra el selector y paga una cuota', async () => {
        const user = userEvent.setup();
        const onConfirm = renderModal();

        expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
        await user.click(confirmButton());
        expect(onConfirm).toHaveBeenCalledWith([gasto], {
            comment: null,
            quotas: 1,
            amount: null,
            amounts: {},
        });
    });

    it('un gasto fijo permite elegir varias cuotas sin mostrar cuotas libres', async () => {
        const user = userEvent.setup();
        const fijo = { ...gasto, fixed_expense: true, number_of_quotas: 0, amount: 100 };
        const onConfirm = renderModal({ allowMultipleQuotas: true, items: [fijo] });

        await user.click(screen.getByRole('button', { name: t('payment.moreQuotas') }));

        expect(quotasInput()).toHaveValue(2);
        expect(screen.queryByText(/sin pagar/)).not.toBeInTheDocument();
        await user.click(confirmButton());
        expect(onConfirm).toHaveBeenCalledWith([fijo], {
            comment: null,
            quotas: 2,
            amount: null,
            amounts: {},
        });
    });
});

describe('ConfirmPaymentModal: gasto fijo de monto variable', () => {
    const luz = {
        ...gasto,
        id: 7,
        name: 'Luz',
        fixed_expense: true,
        variable_amount: true,
        number_of_quotas: 1,
        amount: 50000,
        amount_per_quota: 50000,
    };

    it('pide el monto pagado y lo envía al confirmar', async () => {
        const user = userEvent.setup();
        const onConfirm = renderModal({ allowMultipleQuotas: true, items: [luz] });

        expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
        expect(confirmButton()).toBeDisabled();

        await user.type(document.querySelector('input[inputmode="decimal"]'), '61234,5');

        expect(document.body.textContent).toContain(formatMoney(61234.5, 'ARS'));
        await user.click(confirmButton());
        expect(onConfirm).toHaveBeenCalledWith([luz], {
            comment: null,
            quotas: 1,
            amount: 61234.5,
            amounts: {},
        });
    });

    it('en un marcado de varios gastos pide el monto de cada variable, de a uno', async () => {
        const user = userEvent.setup();
        const gas = { ...luz, id: 8, name: 'Gas', amount: 9000, amount_per_quota: 9000 };
        const onConfirm = renderModal({ items: [gasto, luz, gas], settlementActive: true });
        const amountInput = () => document.querySelector('input[inputmode="decimal"]');

        expect(document.body.textContent).toContain(
            t('payment.variableStepsProgress', { current: 1, total: 2 }),
        );
        expect(document.body.textContent).toContain(
            t('payment.variableStepsMissing', { count: 2 }),
        );
        expect(confirmButton()).toBeDisabled();

        await user.type(amountInput(), '61000');
        await user.click(buttonNamed('payment.variableStepsNext'));

        expect(document.body.textContent).toContain(
            t('payment.variableStepsProgress', { current: 2, total: 2 }),
        );
        expect(amountInput()).toHaveValue('');
        expect(confirmButton()).toBeDisabled();

        await user.type(amountInput(), '9500');

        expect(document.body.textContent).toContain(t('payment.variableStepsDone'));
        await user.click(confirmButton());
        expect(onConfirm).toHaveBeenCalledWith([gasto, luz, gas], {
            comment: null,
            quotas: 1,
            amount: null,
            amounts: { 7: 61000, 8: 9500 },
        });
    });

    it('al volver a un gasto conserva el monto escrito', async () => {
        const user = userEvent.setup();
        const gas = { ...luz, id: 8, name: 'Gas' };
        renderModal({ items: [luz, gas], settlementActive: true });
        const amountInput = () => document.querySelector('input[inputmode="decimal"]');

        await user.type(amountInput(), '700');
        await user.click(
            screen.getByRole('button', {
                name: t('payment.variableStepsGoTo', { name: 'Gas' }),
            }),
        );
        await user.click(buttonNamed('payment.variableStepsPrevious'));

        expect(amountInput().value).toContain('700');
    });
});
