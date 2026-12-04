import { formatMoney } from '../../../utils/FormatMoney';
import { convertCurrency } from '@/utils/convert-currency';
import { Currency } from '@/utils/enums';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';

export default function StatCards({
    summary,
    currency,
    summaryByCurrency,
    preferredCurrency,
    rates,
    vertical = false,
}) {
    const salaryLoaded = hasSalary(summaryByCurrency);

    if (currency === null) {
        return (
            <StatCardsBreakdown
                salaryLoaded={salaryLoaded}
                summaryByCurrency={summaryByCurrency}
                preferredCurrency={preferredCurrency}
                rates={rates}
                vertical={vertical}
            />
        );
    }

    if (!summary) return null;

    const { cuota_egreso = 0, cuota_ingreso = 0, cuota_balance = 0, sueldo = 0 } = summary;

    const cuotaCards = [
        {
            label: t('dashboard.balancePerInstallment', { currency }),
            value: formatMoney(cuota_balance, currency),
            tone:
                cuota_balance >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-500 dark:text-red-400',
        },
        {
            label: t('dashboard.expenseInstallment', { currency }),
            value: formatMoney(cuota_egreso, currency),
            tone: 'text-red-500 dark:text-red-400',
        },
        {
            label: t('dashboard.incomeInstallment', { currency }),
            value: formatMoney(cuota_ingreso, currency),
            tone: 'text-emerald-600 dark:text-emerald-400',
            breakdown: salaryLoaded
                ? {
                      sueldo,
                      cuotas: installmentIncome(cuota_ingreso, sueldo),
                      total: cuota_ingreso,
                      currency,
                  }
                : null,
        },
    ];

    const rowClass = vertical ? 'flex flex-col gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3';

    return (
        <div className="flex flex-col gap-3">
            <div className={rowClass}>
                {cuotaCards.map((c) => (
                    <StatCard
                        key={c.label}
                        label={c.label}
                        value={c.value}
                        tone={c.tone}
                        breakdown={c.breakdown}
                        sub
                        vertical={vertical}
                    />
                ))}
            </div>
        </div>
    );
}

function StatCard({ label, value, tone, breakdown = null, sub = false, vertical = false }) {
    return (
        <div
            className={`flex ${vertical ? 'w-full' : 'min-w-0'} flex-col gap-2 rounded-xl p-3 border ${
                sub
                    ? 'border-black/5 dark:border-white/5 bg-zinc-50 dark:bg-white/3'
                    : 'border-black/10 dark:border-white/10 bg-white dark:bg-white/5'
            }`}
        >
            <p className="whitespace-nowrap text-slate-600 dark:text-slate-300 text-sm font-medium leading-normal">
                {label}
            </p>
            {breakdown ? (
                <IncomeBreakdown {...breakdown} totalClass={`${tone} text-lg`} />
            ) : (
                <p className={`${tone} tracking-tight text-lg font-bold leading-tight`}>{value}</p>
            )}
        </div>
    );
}

function BreakdownRow({
    summaryByCurrency,
    preferredCurrency,
    rates,
    cardDefs,
    salaryLoaded = false,
    sub = false,
    vertical = false,
}) {
    const currencies = currenciesWithExpenses(summaryByCurrency, preferredCurrency);
    const rowClass = vertical ? 'flex flex-col gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3';

    return (
        <div className={rowClass}>
            {cardDefs.map((card) => {
                const total = currencies.reduce((sum, cur) => {
                    const val = summaryByCurrency[cur]?.[card.key] ?? 0;
                    const converted = convertCurrency(val, cur, preferredCurrency, rates);
                    return converted != null ? sum + converted : sum;
                }, 0);

                return (
                    <div
                        key={card.label}
                        className={`flex ${vertical ? 'w-full' : 'min-w-0'} flex-col gap-2 rounded-xl p-3 sm:p-4 border ${
                            sub
                                ? 'border-black/5 dark:border-white/5 bg-zinc-50 dark:bg-white/3'
                                : 'border-black/10 dark:border-white/10 bg-white dark:bg-white/5'
                        }`}
                    >
                        <p className="whitespace-nowrap text-slate-600 dark:text-slate-300 text-sm font-medium leading-normal">
                            {card.label}
                        </p>

                        <div className="flex flex-col gap-1.5 mt-1">
                            {currencies.map((cur) => {
                                const val = summaryByCurrency[cur]?.[card.key] ?? 0;
                                const isEmpty = val === 0;
                                if (card.incomeBreakdown && salaryLoaded) {
                                    const sueldo = summaryByCurrency[cur]?.sueldo ?? 0;
                                    return (
                                        <div key={cur} className="flex flex-col gap-1">
                                            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                                                {cur}
                                            </span>
                                            <IncomeBreakdown
                                                currency={cur}
                                                sueldo={sueldo}
                                                cuotas={installmentIncome(val, sueldo)}
                                                total={val}
                                                totalClass={`${card.tone(val)} ${sub ? 'text-sm' : 'text-base'}`}
                                            />
                                        </div>
                                    );
                                }
                                return (
                                    <div
                                        key={cur}
                                        className="flex items-center justify-between gap-2"
                                    >
                                        <span
                                            className={`shrink-0 text-xs font-semibold w-8 ${isEmpty ? 'text-slate-600 dark:text-slate-700' : 'text-slate-400 dark:text-slate-500'}`}
                                        >
                                            {cur}
                                        </span>
                                        <span
                                            className={`${sub ? 'text-sm' : 'text-base'} whitespace-nowrap font-bold leading-tight tracking-tight ${isEmpty ? 'text-slate-600 dark:text-slate-700' : card.tone(val)}`}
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
            })}
        </div>
    );
}

function currenciesWithExpenses(summaryByCurrency, preferredCurrency) {
    const used = Object.values(Currency).filter((cur) => {
        const s = summaryByCurrency[cur];
        return Boolean(s?.cuota_egreso) || Boolean(s?.cuota_ingreso);
    });
    return used.length > 0 ? used : [preferredCurrency];
}

function StatCardsBreakdown({
    summaryByCurrency,
    preferredCurrency,
    rates,
    salaryLoaded = false,
    vertical = false,
}) {
    if (!summaryByCurrency) return null;

    const cuotaDefs = [
        {
            label: t('dashboard.balancePerInstallmentShort'),
            key: 'cuota_balance',
            tone: (v) =>
                v >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-500 dark:text-red-400',
        },
        {
            label: t('dashboard.expenseInstallmentShort'),
            key: 'cuota_egreso',
            tone: () => 'text-red-500 dark:text-red-400',
        },
        {
            label: t('dashboard.incomeInstallmentShort'),
            key: 'cuota_ingreso',
            tone: () => 'text-emerald-600 dark:text-emerald-400',
            incomeBreakdown: true,
        },
    ];

    return (
        <div className="flex flex-col gap-3">
            <BreakdownRow
                summaryByCurrency={summaryByCurrency}
                preferredCurrency={preferredCurrency}
                rates={rates}
                cardDefs={cuotaDefs}
                salaryLoaded={salaryLoaded}
                sub
                vertical={vertical}
            />
        </div>
    );
}

function hasSalary(summaryByCurrency) {
    return Object.values(summaryByCurrency ?? {}).some((s) => Number(s?.sueldo) > 0);
}

function IncomeBreakdown({ currency, sueldo, cuotas, total, totalClass }) {
    return (
        <div className="flex flex-col gap-0.5">
            {sueldo > 0 && (
                <BreakdownLine
                    label={t('dashboard.salaryLine')}
                    value={formatMoney(sueldo, currency)}
                />
            )}
            <BreakdownLine
                label={t('dashboard.installmentIncomeLine')}
                value={formatMoney(cuotas, currency)}
            />
            <div className="flex items-center justify-between gap-2 mt-1 pt-1 border-t border-black/10 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t('dashboard.incomeTotalLine')}
                </span>
                <span
                    className={`${totalClass} whitespace-nowrap font-bold leading-tight tracking-tight`}
                >
                    {formatMoney(total, currency)}
                </span>
            </div>
        </div>
    );
}

function BreakdownLine({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{label}</span>
            <span className="whitespace-nowrap">{value}</span>
        </div>
    );
}

function installmentIncome(total, sueldo) {
    return Math.max(0, Math.round((total - sueldo) * 100) / 100);
}
