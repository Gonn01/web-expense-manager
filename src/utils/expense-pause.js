import { ExpenseStatus } from '@/utils/enums';

export function canPause(gasto) {
    if (!gasto || gasto.deleted) return false;
    if (gasto.status && gasto.status !== ExpenseStatus.ACTIVE) return false;
    if (gasto.pending_edit_request) return false;
    if (Number(gasto.pending_quotas ?? 0) > 0) return false;
    if (gasto.fixed_expense) return true;
    return Number(gasto.payed_quotas ?? 0) < Number(gasto.number_of_quotas ?? 0);
}

export function isPauseRequest(changes) {
    return typeof changes?.paused === 'boolean';
}

export function needsPauseConfirmation(gasto) {
    return Boolean(gasto?.shared_counterparty);
}
