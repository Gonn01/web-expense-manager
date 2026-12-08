import { formatMoney } from '@/utils/format-money';
import { TONES } from '@/utils/movement-styles';
import { t } from '@/i18n';
import BalanceSection from './BalanceSection';
import CurrencyBreakdown from './CurrencyBreakdown';
import LinesWithTotal from './LinesWithTotal';
import {
    INCOME_TONE,
    EXPENSE_TONE,
    balanceTone,
    installmentIncome,
    balanceLines,
    currenciesWithExpenses,
    overallSummaryIn,
} from '../utils/stat-card-lines';

const expensesOf = (summary) => Number(summary?.cuota_egreso ?? 0);

function SingleAmount({ value, currency, tone }) {
    return (
        <p className={`${tone} tracking-tight text-lg font-bold leading-tight whitespace-nowrap`}>
            {formatMoney(value, currency)}
        </p>
    );
}

export default function BalancesPanel({
    summary,
    currency,
    summaryByCurrency,
    preferredCurrency,
    rates,
    vertical = false,
    headerAction = null,
}) {
    const filtered = currency !== null;
    if (filtered ? !summary : !summaryByCurrency) return null;

    const overallCurrency = filtered ? currency : preferredCurrency;
    const overall = filtered
        ? { summary, unconverted: [] }
        : overallSummaryIn(summaryByCurrency, preferredCurrency, rates);
    const overallBalance = Number(overall.summary.cuota_balance ?? 0);
    const currencies = filtered ? [] : currenciesWithExpenses(summaryByCurrency, preferredCurrency);
    const breakdownProps = { currencies, summaryByCurrency, preferredCurrency, rates };

    const listClass = vertical
        ? 'flex flex-col divide-y divide-black/10 dark:divide-white/10'
        : 'grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-black/10 dark:divide-white/10';

    return (
        <section className="flex flex-col gap-4 rounded-xl border border-black/10 dark:border-white/10 p-3 sm:p-4 bg-white dark:bg-white/5">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">
                    {t('dashboard.balances')}
                </h3>
                {headerAction}
            </div>

            <div className={listClass}>
                <BalanceSection
                    icon="trending_up"
                    tone="income"
                    vertical={vertical}
                    label={
                        filtered
                            ? t('dashboard.periodIncome', { currency })
                            : t('dashboard.periodIncomeShort')
                    }
                >
                    {filtered ? (
                        <SingleAmount
                            value={installmentIncome(summary)}
                            currency={currency}
                            tone={INCOME_TONE}
                        />
                    ) : (
                        <CurrencyBreakdown
                            value={installmentIncome}
                            tone={INCOME_TONE}
                            {...breakdownProps}
                        />
                    )}
                </BalanceSection>

                <BalanceSection
                    icon="trending_down"
                    tone="expense"
                    vertical={vertical}
                    label={
                        filtered
                            ? t('dashboard.periodExpenses', { currency })
                            : t('dashboard.periodExpensesShort')
                    }
                >
                    {filtered ? (
                        <SingleAmount
                            value={expensesOf(summary)}
                            currency={currency}
                            tone={EXPENSE_TONE}
                        />
                    ) : (
                        <CurrencyBreakdown
                            value={expensesOf}
                            tone={EXPENSE_TONE}
                            {...breakdownProps}
                        />
                    )}
                </BalanceSection>

                <BalanceSection
                    icon="account_balance_wallet"
                    tone="overall"
                    vertical={vertical}
                    label={t('dashboard.overallBalance', { currency: overallCurrency })}
                >
                    <LinesWithTotal
                        lines={balanceLines(overall.summary, overallCurrency)}
                        total={formatMoney(overallBalance, overallCurrency)}
                        totalClass={`${balanceTone(overallBalance)} text-lg`}
                    />
                    {overall.unconverted.length > 0 && (
                        <p className={`rounded-md px-2 py-1 text-xs ${TONES.warning.badge}`}>
                            {t('dashboard.overallBalanceMissingRates', {
                                currencies: overall.unconverted.join(', '),
                            })}
                        </p>
                    )}
                </BalanceSection>
            </div>
        </section>
    );
}
