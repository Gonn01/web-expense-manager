function validInstallmentCount(count) {
    const n = Number(count);
    return String(count ?? '').trim() !== '' && Number.isInteger(n) && n >= 1 ? n : null;
}

function positiveAmount(amount) {
    const value = Number(amount);
    return String(amount ?? '').trim() !== '' && value > 0 ? value : null;
}

function toAmountString(value) {
    return String(Math.round(value * 100) / 100);
}

export function totalFromInstallmentAmount(installmentAmount, count) {
    const value = positiveAmount(installmentAmount);
    const n = validInstallmentCount(count);
    if (value === null || n === null) return '';
    return toAmountString(value * n);
}

export function installmentAmountFromTotal(total, count) {
    const value = positiveAmount(total);
    const n = validInstallmentCount(count);
    if (value === null || n === null) return '';
    return toAmountString(value / n);
}
