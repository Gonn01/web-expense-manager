export const MAX_PAYMENT_QUOTAS = 360;

export function maxPayableQuotas(gasto) {
    if (!gasto) return 1;
    if (gasto.fixed_expense) return MAX_PAYMENT_QUOTAS;
    const free =
        (Number(gasto.number_of_quotas) || 0) -
        (Number(gasto.payed_quotas) || 0) -
        (Number(gasto.pending_quotas) || 0);
    return Math.min(MAX_PAYMENT_QUOTAS, Math.max(1, free));
}

export function clampQuotas(value, max) {
    const quotas = Math.trunc(Number(value));
    if (!Number.isFinite(quotas) || quotas < 1) return 1;
    return Math.min(quotas, max);
}
