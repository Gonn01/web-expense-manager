import { convertCurrency } from '@/utils/convert-currency';
import { formatAmount } from '@/utils/FormatMoney';
import { Currency } from '@/utils/enums';
import { t } from '@/i18n';

const RATE_NAMES = {
    [Currency.USD]: 'share.rateUsd',
    [Currency.EUR]: 'share.rateEur',
    [Currency.BRL]: 'share.rateBrl',
    [Currency.CLP]: 'share.rateClp',
    [Currency.UYU]: 'share.rateUyu',
};

function purchaseText(it, displayCur, rates) {
    const original = Number(it.amount_per_quota ?? 0);
    const originalPart = `${original.toFixed(1)} ${it.currency_type}`;
    let amount;
    if (!displayCur || it.currency_type === displayCur) {
        amount = originalPart;
    } else {
        const converted = convertCurrency(original, it.currency_type, displayCur, rates);
        amount = `${originalPart} (${(converted ?? 0).toFixed(1)} ${displayCur})`;
    }
    const cuota = it.fixed_expense
        ? it.type === 'INGRESO'
            ? t('common.fixedIncome')
            : t('common.fixedExpense')
        : t('share.installmentProgress', { number: it.payed_quotas, total: it.number_of_quotas });
    return `${it.name}: ${amount}\n${cuota}\n\n`;
}

const isIncome = (it) => it.type === 'INGRESO';

export function buildWhatsAppText(group, selectedCurrency, preferredCurrency, rates) {
    const cur = selectedCurrency ?? preferredCurrency ?? Currency.ARS;
    const itemRates = selectedCurrency ? null : rates;
    const items = selectedCurrency
        ? group.items.filter((i) => i.currency_type === selectedCurrency)
        : group.items;
    const activeItems = items.filter((i) => !i.is_postponed);
    const postponedItems = items.filter((i) => i.is_postponed);

    const egresos = activeItems.filter((i) => !isIncome(i));
    const ingresos = activeItems.filter(isIncome);
    const amountOf = (it) =>
        selectedCurrency
            ? Number(it.amount_per_quota ?? 0)
            : (convertCurrency(Number(it.amount_per_quota ?? 0), it.currency_type, cur, rates) ??
              0);
    const totalDebtor = egresos.reduce((s, it) => s + amountOf(it), 0);
    const totalCreditor = ingresos.reduce((s, it) => s + amountOf(it), 0);
    const showSectionTotals = egresos.length > 0 && ingresos.length > 0;

    const buf = [`${group.name}: \n`];

    if (egresos.length > 0) {
        buf.push(`\n${t('share.iOweYou', { currency: cur })}\n\n`);
        for (const it of egresos) buf.push(purchaseText(it, cur, itemRates));
        if (showSectionTotals) {
            buf.push(`${t('share.totalIOweYou')} ${formatAmount(totalDebtor)} ${cur}\n\n`);
        }
        buf.push('\n');
    }
    if (ingresos.length > 0) {
        buf.push(`${t('share.youOweMe', { currency: cur })}\n\n`);
        for (const it of ingresos) buf.push(purchaseText(it, cur, itemRates));
        if (showSectionTotals) {
            buf.push(`${t('share.totalYouOweMe')} ${formatAmount(totalCreditor)} ${cur}\n\n`);
        }
        buf.push('\n');
    }

    const postponedEgresos = postponedItems.filter((i) => !isIncome(i));
    const postponedIngresos = postponedItems.filter(isIncome);
    if (postponedEgresos.length > 0) {
        buf.push(`${t('share.postponedIOweYou', { currency: cur })}\n\n`);
        for (const it of postponedEgresos) buf.push(purchaseText(it, cur, itemRates));
        buf.push('\n');
    }
    if (postponedIngresos.length > 0) {
        buf.push(`${t('share.postponedYouOweMe', { currency: cur })}\n\n`);
        for (const it of postponedIngresos) buf.push(purchaseText(it, cur, itemRates));
        buf.push('\n');
    }

    if (!selectedCurrency) {
        for (const code of Object.values(Currency)) {
            const used = items.some((i) => i.currency_type === code);
            if (used && rates?.[code]) {
                const rate = rates[code];
                const line = RATE_NAMES[code]
                    ? t('share.rateUsed', { name: t(RATE_NAMES[code]), code, rate })
                    : t('share.rateUsedGeneric', { code, rate });
                buf.push(`${line}\n\n\n`);
            }
        }
    }

    const balance = totalDebtor - totalCreditor;
    const label = balance < 0 ? t('share.summaryYouOweMe') : t('share.summaryIOweYou');
    buf.push(`${label} ${formatAmount(Math.abs(balance))} ${cur}`);
    if (showSectionTotals) {
        buf.push(
            ` (${formatAmount(Math.max(totalDebtor, totalCreditor))} - ${formatAmount(Math.min(totalDebtor, totalCreditor))})`,
        );
    }
    return buf.join('');
}
