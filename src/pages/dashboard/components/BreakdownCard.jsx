import { formatMoney } from '@/utils/format-money';
import { convertCurrency } from '@/utils/convert-currency';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';
import LinesWithTotal from './LinesWithTotal';

export default function BreakdownCard({
    card,
    currencies,
    summaryByCurrency,
    preferredCurrency,
    rates,
    vertical,
}) {
    const total = currencies.reduce((sum, cur) => {
        const val = card.value(summaryByCurrency[cur]);
        const converted = convertCurrency(val, cur, preferredCurrency, rates);
        return converted != null ? sum + converted : sum;
    }, 0);

    return (
        <div
            className={`flex ${vertical ? 'w-full' : 'min-w-0'} flex-col gap-2 rounded-xl p-3 sm:p-4 border border-black/5 dark:border-white/5 bg-zinc-50 dark:bg-white/3`}
        >
            <p className="whitespace-nowrap text-slate-600 dark:text-slate-300 text-sm font-medium leading-normal">
                {card.label}
            </p>

            <div className="flex flex-col gap-1.5 mt-1">
                {currencies.map((cur) => {
                    const summary = summaryByCurrency[cur];
                    const val = card.value(summary);
                    const isEmpty = val === 0;
                    if (card.lines) {
                        return (
                            <div key={cur} className="flex flex-col gap-1">
                                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                                    {cur}
                                </span>
                                <LinesWithTotal
                                    lines={card.lines(summary, cur)}
                                    total={formatMoney(val, cur)}
                                    totalClass={`${card.tone(val)} text-sm`}
                                />
                            </div>
                        );
                    }
                    return (
                        <div key={cur} className="flex items-center justify-between gap-2">
                            <span
                                className={`shrink-0 text-xs font-semibold w-8 ${isEmpty ? 'text-slate-600 dark:text-slate-700' : 'text-slate-400 dark:text-slate-500'}`}
                            >
                                {cur}
                            </span>
                            <span
                                className={`text-sm whitespace-nowrap font-bold leading-tight tracking-tight ${isEmpty ? 'text-slate-600 dark:text-slate-700' : card.tone(val)}`}
                            >
                                {new Intl.NumberFormat(getIntlLocale(), {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(val)}
                            </span>
                        </div>
                    );
                })}
            </div>

            {rates && (
                <div className="mt-2 pt-2 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                    <span className="whitespace-nowrap text-xs text-slate-400 dark:text-slate-500">
                        {t('dashboard.totalIn', { currency: preferredCurrency })}
                    </span>
                    <span
                        className={`${card.tone(total)} ml-auto whitespace-nowrap text-sm font-bold tracking-tight`}
                    >
                        {formatMoney(total, preferredCurrency)}
                    </span>
                </div>
            )}
        </div>
    );
}
