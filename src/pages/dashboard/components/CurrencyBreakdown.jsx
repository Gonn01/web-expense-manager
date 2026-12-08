import { formatMoney } from '@/utils/format-money';
import { convertCurrency } from '@/utils/convert-currency';
import { getIntlLocale, t } from '@/i18n';

export default function CurrencyBreakdown({
    value,
    tone,
    currencies,
    summaryByCurrency,
    preferredCurrency,
    rates,
}) {
    const total = currencies.reduce((sum, cur) => {
        const converted = convertCurrency(
            value(summaryByCurrency[cur]),
            cur,
            preferredCurrency,
            rates,
        );
        return converted != null ? sum + converted : sum;
    }, 0);
    const onlyPreferred = currencies.length === 1 && currencies[0] === preferredCurrency;

    return (
        <div className="flex flex-col gap-1.5">
            {currencies.map((cur) => {
                const val = value(summaryByCurrency[cur]);
                const isEmpty = val === 0;
                return (
                    <div key={cur} className="flex items-center justify-between gap-3">
                        <span
                            className={`shrink-0 text-xs font-semibold ${isEmpty ? 'text-slate-400 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'}`}
                        >
                            {cur}
                        </span>
                        <span
                            className={`text-sm whitespace-nowrap font-bold leading-tight tracking-tight ${isEmpty ? 'text-slate-400 dark:text-slate-600' : tone}`}
                        >
                            {new Intl.NumberFormat(getIntlLocale(), {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            }).format(val)}
                        </span>
                    </div>
                );
            })}

            {rates && !onlyPreferred && (
                <div className="mt-1 pt-1.5 border-t border-dashed border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                    <span className="whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                        {t('dashboard.totalIn', { currency: preferredCurrency })}
                    </span>
                    <span
                        className={`${tone} ml-auto whitespace-nowrap text-sm font-bold tracking-tight`}
                    >
                        {formatMoney(total, preferredCurrency)}
                    </span>
                </div>
            )}
        </div>
    );
}
