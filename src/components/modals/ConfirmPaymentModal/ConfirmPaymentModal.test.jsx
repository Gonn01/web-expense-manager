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
        expect(onConfirm).toHaveBeenCalledWith([gasto], { comment: null, quotas: 3 });
    });

    it('sin allowMultipleQuotas no muestra el selector y paga una cuota', async () => {
        const user = userEvent.setup();
        const onConfirm = renderModal();

        expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
        await user.click(confirmButton());
        expect(onConfirm).toHaveBeenCalledWith([gasto], { comment: null, quotas: 1 });
    });

    it('un gasto fijo permite elegir varias cuotas sin mostrar cuotas libres', async () => {
        const user = userEvent.setup();
        const fijo = { ...gasto, fixed_expense: true, number_of_quotas: 0, amount: 100 };
        const onConfirm = renderModal({ allowMultipleQuotas: true, items: [fijo] });

        await user.click(screen.getByRole('button', { name: t('payment.moreQuotas') }));

        expect(quotasInput()).toHaveValue(2);
        expect(screen.queryByText(/sin pagar/)).not.toBeInTheDocument();
        await user.click(confirmButton());
        expect(onConfirm).toHaveBeenCalledWith([fijo], { comment: null, quotas: 2 });
    });
});
