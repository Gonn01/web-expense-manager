import { Currency } from '@/utils/enums';

const CURRENCY_VALUES = Object.values(Currency);

export const SALARY_CATEGORY_ID = 'sueldo';

export function salaryOf(user) {
    const amount = Number(user?.sueldo ?? 0);
    if (!Number.isFinite(amount) || amount <= 0) return null;
    const currency = CURRENCY_VALUES.includes(user?.sueldo_currency)
        ? user.sueldo_currency
        : Currency.ARS;
    return { amount, currency };
}

export function summaryWithSalary(summaryByCurrency, salary) {
    if (!summaryByCurrency || !salary) return summaryByCurrency;
    const base = summaryByCurrency[salary.currency] ?? {
        total_egreso: 0,
        total_ingreso: 0,
        total_balance: 0,
        cuota_egreso: 0,
        cuota_ingreso: 0,
        cuota_balance: 0,
    };
    return {
        ...summaryByCurrency,
        [salary.currency]: {
            ...base,
            cuota_ingreso: base.cuota_ingreso + salary.amount,
            cuota_balance: base.cuota_balance + salary.amount,
            sueldo: salary.amount,
        },
    };
}
