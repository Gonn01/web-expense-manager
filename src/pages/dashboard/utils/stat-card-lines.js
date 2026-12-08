import { Currency } from '@/utils/enums';
import { convertCurrency } from '@/utils/convert-currency';
import { formatMoney } from '@/utils/format-money';
import { t } from '@/i18n';

export const INCOME_TONE = 'text-emerald-600 dark:text-emerald-400';
export const EXPENSE_TONE = 'text-red-500 dark:text-red-400';
export const balanceTone = (v) => (v >= 0 ? INCOME_TONE : EXPENSE_TONE);

export function installmentIncome(summary) {
    const total = Number(summary?.cuota_ingreso ?? 0);
    const sueldo = Number(summary?.sueldo ?? 0);
    return Math.max(0, Math.round((total - sueldo) * 100) / 100);
}

export function balanceLines(summary, currency) {
    const sueldo = Number(summary?.sueldo ?? 0);
    return [
        {
            label: t('dashboard.incomeLine'),
            value: `+${formatMoney(installmentIncome(summary), currency)}`,
            tone: INCOME_TONE,
        },
        ...(sueldo > 0
            ? [
                  {
                      label: t('dashboard.salaryLine'),
                      value: `+${formatMoney(sueldo, currency)}`,
                      tone: INCOME_TONE,
                  },
              ]
            : []),
        {
            label: t('dashboard.expensesLine'),
            value: `−${formatMoney(summary?.cuota_egreso ?? 0, currency)}`,
            tone: EXPENSE_TONE,
        },
    ];
}

const round2 = (value) => Math.round(value * 100) / 100;

export function overallSummaryIn(summaryByCurrency, targetCurrency, rates) {
    let income = 0;
    let salary = 0;
    let expenses = 0;
    const unconverted = [];

    Object.values(Currency).forEach((cur) => {
        const summary = summaryByCurrency?.[cur];
        const parts = [
            installmentIncome(summary),
            Number(summary?.sueldo ?? 0),
            Number(summary?.cuota_egreso ?? 0),
        ];
        if (parts.every((value) => value === 0)) return;
        const converted = parts.map((value) => convertCurrency(value, cur, targetCurrency, rates));
        if (converted.some((value) => value == null)) {
            unconverted.push(cur);
            return;
        }
        income += converted[0];
        salary += converted[1];
        expenses += converted[2];
    });

    income = round2(income);
    salary = round2(salary);
    expenses = round2(expenses);

    return {
        summary: {
            cuota_ingreso: round2(income + salary),
            sueldo: salary,
            cuota_egreso: expenses,
            cuota_balance: round2(income + salary - expenses),
        },
        unconverted,
    };
}

export function currenciesWithExpenses(summaryByCurrency, preferredCurrency) {
    const used = Object.values(Currency).filter((cur) => {
        const s = summaryByCurrency[cur];
        return Boolean(s?.cuota_egreso) || Boolean(s?.cuota_ingreso);
    });
    return used.length > 0 ? used : [preferredCurrency];
}
