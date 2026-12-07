import TextInput from '@/components/TextInput';
import { formatMoney } from '@/utils/format-money';
import { t } from '@/i18n';

export default function PaymentAmountField({ item, value, onChange, disabled = false, error }) {
    return (
        <div className="mt-3 text-left" data-field="paidAmount">
            <TextInput
                label={t('payment.paidAmountLabel', { currency: item.currency_type })}
                type="amount"
                placeholder={formatMoney(item.amount_per_quota, item.currency_type)}
                value={value}
                onChange={onChange}
                disabled={disabled}
                error={error}
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t('payment.paidAmountHint', {
                    amount: formatMoney(item.amount_per_quota, item.currency_type),
                })}
            </p>
        </div>
    );
}
