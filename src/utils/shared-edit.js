import { formatMoney } from './format-money';
import { isPauseRequest } from './expense-pause';
import { t } from '@/i18n';
import { ExpenseType } from '@/utils/enums';

function frequencyLabel(fixed, quotas) {
    if (fixed) return t('common.fixed');
    return Number(quotas) > 1
        ? t('sharedEdit.installments', { count: Number(quotas) })
        : t('sharedEdit.singlePayment');
}

function typeLabel(type) {
    return type === ExpenseType.INGRESO ? t('common.income') : t('common.expense');
}

export function sharedEditChanges(gasto, payload) {
    const changes = {};
    const name = payload.name?.trim();
    if (name && name !== String(gasto.name ?? '').trim()) changes.name = name;
    if (Number(payload.amount) !== Number(gasto.amount)) changes.amount = Number(payload.amount);
    if (payload.currency_type !== gasto.currency_type)
        changes.currency_type = payload.currency_type;
    if (payload.type !== gasto.type) changes.type = payload.type;
    if (Boolean(payload.fixed_expense) !== Boolean(gasto.fixed_expense)) {
        changes.fixed_expense = Boolean(payload.fixed_expense);
    }
    const variable = Boolean(payload.fixed_expense && payload.variable_amount);
    if (variable !== Boolean(gasto.fixed_expense && gasto.variable_amount)) {
        changes.variable_amount = variable;
    }
    if (
        !payload.fixed_expense &&
        Number(payload.number_of_quotas) !== Number(gasto.number_of_quotas)
    ) {
        changes.number_of_quotas = Number(payload.number_of_quotas);
    }
    return Object.keys(changes).length ? changes : null;
}

export function describeSharedEdit(changes, gasto) {
    if (isPauseRequest(changes))
        return [t(changes.paused ? 'sharedEdit.pause' : 'sharedEdit.resume')];
    const lines = [];
    if (changes.name) {
        lines.push(
            `${t('sharedEdit.name')}: "${gasto.name ?? gasto.gasto_name}" → "${changes.name}"`,
        );
    }
    if (changes.amount !== undefined) {
        lines.push(
            `${t('sharedEdit.amount')}: ${formatMoney(gasto.amount, gasto.currency_type)} → ${formatMoney(
                changes.amount,
                changes.currency_type ?? gasto.currency_type,
            )}`,
        );
    }
    if (changes.currency_type)
        lines.push(
            `${t('sharedEdit.currency')}: ${gasto.currency_type} → ${changes.currency_type}`,
        );
    if (changes.type)
        lines.push(
            `${t('sharedEdit.type')}: ${typeLabel(gasto.type)} → ${typeLabel(changes.type)}`,
        );
    if (changes.fixed_expense !== undefined || changes.number_of_quotas !== undefined) {
        const fixed = changes.fixed_expense ?? gasto.fixed_expense;
        const quotas = changes.number_of_quotas ?? gasto.number_of_quotas;
        lines.push(
            `${t('sharedEdit.frequency')}: ${frequencyLabel(gasto.fixed_expense, gasto.number_of_quotas)} → ${frequencyLabel(fixed, quotas)}`,
        );
    }
    const fixedAfter = changes.fixed_expense ?? Boolean(gasto.fixed_expense);
    if (changes.variable_amount !== undefined && fixedAfter && gasto.fixed_expense) {
        const amountLabel = (variable) =>
            t(variable ? 'sharedEdit.variableAmount' : 'sharedEdit.fixedAmount');
        lines.push(
            `${t('sharedEdit.amountPerPayment')}: ${amountLabel(Boolean(gasto.variable_amount))} → ${amountLabel(changes.variable_amount)}`,
        );
    }
    return lines;
}
