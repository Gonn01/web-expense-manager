import Icon from '@/components/Icon';
import { clampQuotas } from '@/utils/payable-quotas';
import { t } from '@/i18n';

export default function PaymentQuotasField({
    value,
    max,
    onChange,
    disabled = false,
    showAvailable = true,
}) {
    const stepButton =
        'flex size-9 items-center justify-center rounded-lg border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40';

    return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-left text-sm text-slate-600 dark:text-slate-300">
            <div className="flex flex-col">
                <span id="payment-quotas-label">{t('payment.quotasLabel')}</span>
                {showAvailable && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t('payment.quotasAvailable', { count: max })}
                    </span>
                )}
            </div>
            <div
                className="flex items-center gap-2"
                role="group"
                aria-labelledby="payment-quotas-label"
            >
                <button
                    type="button"
                    className={stepButton}
                    onClick={() => onChange(clampQuotas(value - 1, max))}
                    disabled={disabled || value <= 1}
                    aria-label={t('payment.fewerQuotas')}
                >
                    <Icon name="remove" className="text-lg" />
                </button>
                <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={max}
                    value={value}
                    disabled={disabled}
                    aria-labelledby="payment-quotas-label"
                    onChange={(e) => onChange(clampQuotas(e.target.value, max))}
                    className="h-9 w-16 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent text-center text-sm font-semibold text-slate-900 dark:text-white disabled:opacity-60"
                />
                <button
                    type="button"
                    className={stepButton}
                    onClick={() => onChange(clampQuotas(value + 1, max))}
                    disabled={disabled || value >= max}
                    aria-label={t('payment.moreQuotas')}
                >
                    <Icon name="add" className="text-lg" />
                </button>
            </div>
        </div>
    );
}
