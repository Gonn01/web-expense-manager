import { convertCurrency } from '@/utils/convert-currency';
import { formatAmount } from '@/utils/format-money';
import { Currency } from '@/utils/enums';
import { t } from '@/i18n';
import { isIncome } from '@/utils/expense-type';

const RATE_NAMES = {
    [Currency.USD]: 'share.rateUsd',
    [Currency.EUR]: 'share.rateEur',
    [Currency.BRL]: 'share.rateBrl',
    [Currency.CLP]: 'share.rateClp',
    [Currency.UYU]: 'share.rateUyu',
};

function nextInstallment(it) {
    const total = Number(it.number_of_quotas ?? 0);
    const next = Number(it.payed_quotas ?? 0) + 1;
    return total > 0 ? Math.min(next, total) : next;
}

function purchaseLine(it, displayCur, rates) {
    const original = Number(it.amount_per_quota ?? 0);
    const originalPart = `${formatAmount(original)} ${it.currency_type}`;
    let amount = originalPart;
    if (displayCur && it.currency_type !== displayCur) {
        const converted = convertCurrency(original, it.currency_type, displayCur, rates);
        amount = `${originalPart} (≈ ${formatAmount(converted ?? 0)} ${displayCur})`;
    }
    const cuota = it.fixed_expense
        ? isIncome(it)
            ? t('common.fixedIncome')
            : t('common.fixedExpense')
        : t('share.installmentProgress', {
              number: nextInstallment(it),
              total: it.number_of_quotas,
          });
    return `• ${it.name}: ${amount} · ${cuota}\n`;
}

export function buildWhatsAppText(
    group,
    selectedCurrency,
    preferredCurrency,
    rates,
    isPaid = () => false,
) {
    const cur = selectedCurrency ?? preferredCurrency ?? Currency.ARS;
    const itemRates = selectedCurrency ? null : rates;
    const items = selectedCurrency
        ? group.items.filter((i) => i.currency_type === selectedCurrency)
        : group.items;
    const activeItems = items.filter((i) => !i.is_postponed);
    const owedItems = activeItems.filter((i) => !isPaid(i));
    const paidItems = activeItems.filter((i) => isPaid(i));
    const postponedItems = items.filter((i) => i.is_postponed);

    const egresos = owedItems.filter((i) => !isIncome(i));
    const ingresos = owedItems.filter(isIncome);
    const amountOf = (it) =>
        selectedCurrency
            ? Number(it.amount_per_quota ?? 0)
            : (convertCurrency(Number(it.amount_per_quota ?? 0), it.currency_type, cur, rates) ??
              0);
    const totalDebtor = egresos.reduce((s, it) => s + amountOf(it), 0);
    const totalCreditor = ingresos.reduce((s, it) => s + amountOf(it), 0);
    const showSectionTotals = egresos.length > 0 && ingresos.length > 0;

    const blocks = [`*${group.name}*`];

    const section = (title, list, totalLine) => {
        if (list.length === 0) return;
        const lines = [`${title}\n`, ...list.map((it) => purchaseLine(it, cur, itemRates))];
        if (totalLine) lines.push(`${totalLine}\n`);
        blocks.push(lines.join('').trimEnd());
    };

    section(
        t('share.iOweYou', { currency: cur }),
        egresos,
        showSectionTotals && `${t('share.totalIOweYou')} ${formatAmount(totalDebtor)} ${cur}`,
    );
    section(
        t('share.youOweMe', { currency: cur }),
        ingresos,
        showSectionTotals && `${t('share.totalYouOweMe')} ${formatAmount(totalCreditor)} ${cur}`,
    );
    section(t('share.paidInSession'), paidItems);
    section(
        t('share.postponedIOweYou', { currency: cur }),
        postponedItems.filter((i) => !isIncome(i)),
    );
    section(t('share.postponedYouOweMe', { currency: cur }), postponedItems.filter(isIncome));

    if (!selectedCurrency) {
        const rateLines = Object.values(Currency)
            .filter((code) => rates?.[code] && items.some((i) => i.currency_type === code))
            .map((code) =>
                RATE_NAMES[code]
                    ? t('share.rateUsed', { name: t(RATE_NAMES[code]), code, rate: rates[code] })
                    : t('share.rateUsedGeneric', { code, rate: rates[code] }),
            );
        if (rateLines.length > 0) blocks.push(rateLines.map((l) => `_${l}_`).join('\n'));
    }

    const balance = totalDebtor - totalCreditor;
    const label = balance < 0 ? t('share.summaryYouOweMe') : t('share.summaryIOweYou');
    let summary = `*${label} ${formatAmount(Math.abs(balance))} ${cur}*`;
    if (showSectionTotals) {
        summary += ` (${formatAmount(Math.max(totalDebtor, totalCreditor))} - ${formatAmount(Math.min(totalDebtor, totalCreditor))})`;
    }
    blocks.push(summary);

    return blocks.join('\n\n');
}

export const DASHBOARD_SUMMARY_SEPARATOR = '\n\n————————\n\n';

export function buildDashboardWhatsAppText(
    groups,
    selectedCurrency,
    preferredCurrency,
    rates,
    isPaid = () => false,
) {
    return groups
        .filter((g) => g.items.length > 0)
        .map((g) => buildWhatsAppText(g, selectedCurrency, preferredCurrency, rates, isPaid))
        .join(DASHBOARD_SUMMARY_SEPARATOR);
}
