import { formatMoney } from '../../../utils/FormatMoney';
import { convertCurrency } from '@/utils/convert-currency';
import { Currency } from '@/utils/enums';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';

const INCOME_TONE = 'text-emerald-600 dark:text-emerald-400';
const EXPENSE_TONE = 'text-red-500 dark:text-red-400';
const balanceTone = (v) => (v >= 0 ? INCOME_TONE : EXPENSE_TONE);

export default function StatCards({
    summary,
    currency,
    summaryByCurrency,
    preferredCurrency,
    rates,
    vertical = false,
}) {
    if (currency === null) {
        return (
            <StatCardsBreakdown
                summaryByCurrency={summaryByCurrency}
                preferredCurrency={preferredCurrency}
                rates={rates}
                vertical={vertical}
            />
        );
    }

    if (!summary) return null;

    const { cuota_egreso = 0, cuota_ingreso = 0, cuota_balance = 0 } = summary;
    const rowClass = vertical ? 'flex flex-col gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3';

    return (
        <div className="flex flex-col gap-3">
            <div className={rowClass}>
                <StatCard label={t('dashboard.periodIncome', { currency })} vertical={vertical}>
                    <LinesWithTotal
                        lines={incomeLines(summary, currency)}
                        total={formatMoney(cuota_ingreso, currency)}
                        totalClass={`${INCOME_TONE} text-lg`}
                    />
                </StatCard>
                <StatCard label={t('dashboard.periodExpenses', { currency })} vertical={vertical}>
                    <p className={`${EXPENSE_TONE} tracking-tight text-lg font-bold leading-tight`}>
                        {formatMoney(cuota_egreso, currency)}
                    </p>
                </StatCard>
                <StatCard label={t('dashboard.overallBalance', { currency })} vertical={vertical}>
                    <LinesWithTotal
                        lines={balanceLines(summary, currency)}
                        total={formatMoney(cuota_balance, currency)}
                        totalClass={`${balanceTone(cuota_balance)} text-lg`}
                    />
                </StatCard>
            </div>
        </div>
    );
}

function StatCard({ label, vertical = false, children }) {
    return (
        <div
            className={`flex ${vertical ? 'w-full' : 'min-w-0'} flex-col gap-2 rounded-xl p-3 border border-black/5 dark:border-white/5 bg-zinc-50 dark:bg-white/3`}
        >
            <p className="whitespace-nowrap text-slate-600 dark:text-slate-300 text-sm font-medium leading-normal">
                {label}
            </p>
            {children}
        </div>
    );
}

function installmentIncome(summary) {
    const total = Number(summary?.cuota_ingreso ?? 0);
    const sueldo = Number(summary?.sueldo ?? 0);
    return Math.max(0, Math.round((total - sueldo) * 100) / 100);
}

function incomeLines(summary, currency) {
    const sueldo = Number(summary?.sueldo ?? 0);
    return [
        ...(sueldo > 0
            ? [{ label: t('dashboard.salaryLine'), value: formatMoney(sueldo, currency) }]
            : []),
        {
            label: t('dashboard.installmentIncomeLine'),
            value: formatMoney(installmentIncome(summary), currency),
        },
    ];
}

function balanceLines(summary, currency) {
    const sueldo = Number(summary?.sueldo ?? 0);
    return [
        {
            label: `+ ${t('dashboard.installmentIncomeLine')}`,
            value: formatMoney(installmentIncome(summary), currency),
        },
        ...(sueldo > 0
            ? [{ label: `+ ${t('dashboard.salaryLine')}`, value: formatMoney(sueldo, currency) }]
            : []),
        {
            label: `− ${t('dashboard.expensesLine')}`,
            value: formatMoney(summary?.cuota_egreso ?? 0, currency),
        },
    ];
}

function LinesWithTotal({ lines, total, totalClass }) {
    return (
        <div className="flex flex-col gap-0.5">
            {lines.map((line) => (
                <div
                    key={line.label}
                    className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"
                >
                    <span>{line.label}</span>
                    <span className="whitespace-nowrap">{line.value}</span>
                </div>
            ))}
            <div className="flex items-center justify-between gap-2 mt-1 pt-1 border-t border-black/10 dark:border-white/10">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t('dashboard.incomeTotalLine')}
                </span>
                <span
                    className={`${totalClass} whitespace-nowrap font-bold leading-tight tracking-tight`}
                >
                    {total}
                </span>
            </div>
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

function StatCardsBreakdown({ summaryByCurrency, preferredCurrency, rates, vertical = false }) {
    if (!summaryByCurrency) return null;

    const currencies = currenciesWithExpenses(summaryByCurrency, preferredCurrency);
    const rowClass = vertical ? 'flex flex-col gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3';
    const cards = [
        {
            label: t('dashboard.periodIncomeShort'),
            key: 'cuota_ingreso',
            tone: () => INCOME_TONE,
            lines: incomeLines,
        },
        {
            label: t('dashboard.periodExpensesShort'),
            key: 'cuota_egreso',
            tone: () => EXPENSE_TONE,
        },
        {
            label: t('dashboard.overallBalanceShort'),
            key: 'cuota_balance',
            tone: balanceTone,
            lines: balanceLines,
        },
    ];

    return (
        <div className="flex flex-col gap-3">
            <div className={rowClass}>
                {cards.map((card) => (
                    <BreakdownCard
                        key={card.key}
                        card={card}
                        currencies={currencies}
                        summaryByCurrency={summaryByCurrency}
                        preferredCurrency={preferredCurrency}
                        rates={rates}
                        vertical={vertical}
                    />
                ))}
            </div>
        </div>
    );
}

function BreakdownCard({
    card,
    currencies,
    summaryByCurrency,
    preferredCurrency,
    rates,
    vertical,
}) {
    const total = currencies.reduce((sum, cur) => {
        const val = summaryByCurrency[cur]?.[card.key] ?? 0;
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
                    const val = summary?.[card.key] ?? 0;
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
