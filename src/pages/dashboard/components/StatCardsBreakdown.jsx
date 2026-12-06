import { t } from '@/i18n';
import BreakdownCard from './BreakdownCard';
import {
    INCOME_TONE,
    EXPENSE_TONE,
    balanceTone,
    installmentIncome,
    balanceLines,
    currenciesWithExpenses,
} from '../utils/stat-card-lines';

export default function StatCardsBreakdown({
    summaryByCurrency,
    preferredCurrency,
    rates,
    vertical = false,
}) {
    if (!summaryByCurrency) return null;

    const currencies = currenciesWithExpenses(summaryByCurrency, preferredCurrency);
    const rowClass = vertical ? 'flex flex-col gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3';
    const cards = [
        {
            label: t('dashboard.periodIncomeShort'),
            value: installmentIncome,
            tone: () => INCOME_TONE,
        },
        {
            label: t('dashboard.periodExpensesShort'),
            value: (summary) => Number(summary?.cuota_egreso ?? 0),
            tone: () => EXPENSE_TONE,
        },
        {
            label: t('dashboard.overallBalanceShort'),
            value: (summary) => Number(summary?.cuota_balance ?? 0),
            tone: balanceTone,
            lines: balanceLines,
        },
    ];

    return (
        <div className="flex flex-col gap-3">
            <div className={rowClass}>
                {cards.map((card) => (
                    <BreakdownCard
                        key={card.label}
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
