import { isIncome } from '@/utils/expense-type';
import { roundMoney } from '@/utils/round-money';

function amountToPay(item, checkedExpenses) {
    const mark = checkedExpenses[String(item.id)];
    return Number(mark?.amount ?? item.amount_per_quota ?? 0);
}

export function partialPaymentTotals(items = [], checkedExpenses = {}) {
    const byCurrency = new Map();
    for (const item of items) {
        if (isIncome(item) || item.is_postponed) continue;
        const amount = amountToPay(item, checkedExpenses);
        const currency = item.currency_type;
        const current = byCurrency.get(currency) ?? { currency, total: 0, count: 0 };
        current.total = roundMoney(current.total + amount);
        current.count += 1;
        byCurrency.set(currency, current);
    }
    return [...byCurrency.values()];
}

export function partialPaymentSummary(total, partial) {
    if (!partial) return null;
    const paid = roundMoney(partial.paid_amount);
    const remainder = roundMoney(total - paid);
    return { paid, total: roundMoney(total), remainder, covered: remainder <= 0 };
}

export function validatePartialAmount(amount, total) {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return 'invalid';
    if (roundMoney(value) >= roundMoney(total)) return 'notLess';
    return null;
}
