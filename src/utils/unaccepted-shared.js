import { ExpenseStatus } from '@/utils/enums';

const UNACCEPTED_STATUSES = new Set([ExpenseStatus.PENDING_APPROVAL, ExpenseStatus.REJECTED]);

export function isUnacceptedSharedOriginal(gasto) {
    return (
        gasto?.financial_entity_id != null &&
        gasto.shared_from_id == null &&
        UNACCEPTED_STATUSES.has(gasto.status)
    );
}
