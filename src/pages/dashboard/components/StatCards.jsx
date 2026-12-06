import { formatMoney } from '@/utils/format-money';
import { t } from '@/i18n';
import StatCard from './StatCard';
import LinesWithTotal from './LinesWithTotal';
import StatCardsBreakdown from './StatCardsBreakdown';
import {
    INCOME_TONE,
    EXPENSE_TONE,
    balanceTone,
    installmentIncome,
    balanceLines,
} from '../utils/stat-card-lines';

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

    const { cuota_egreso = 0, cuota_balance = 0 } = summary;
    const rowClass = vertical ? 'flex flex-col gap-3' : 'grid grid-cols-1 sm:grid-cols-3 gap-3';

    return (
        <div className="flex flex-col gap-3">
            <div className={rowClass}>
                <StatCard label={t('dashboard.periodIncome', { currency })} vertical={vertical}>
                    <p className={`${INCOME_TONE} tracking-tight text-lg font-bold leading-tight`}>
                        {formatMoney(installmentIncome(summary), currency)}
                    </p>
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
