export function isVariableAmount(gasto) {
    return Boolean(gasto?.fixed_expense && gasto?.variable_amount);
}

export function parsePaidAmount(value) {
    if (value === null || value === undefined || String(value).trim() === '') return null;
    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0 ? amount : null;
}
