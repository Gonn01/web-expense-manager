import { inDateRange } from '@/utils/date-range';

export const EMPTY_EXPENSE_FILTERS = Object.freeze({
    currency: null,
    typeFilter: null,
    fixedFilter: null,
    createdFrom: '',
    createdTo: '',
});

const hasCreatedRange = (filters) => Boolean(filters.createdFrom || filters.createdTo);

export function countActiveExpenseFilters(filters = EMPTY_EXPENSE_FILTERS) {
    return (
        [filters.currency, filters.typeFilter, filters.fixedFilter].filter(
            (value) => value !== null && value !== undefined,
        ).length + (hasCreatedRange(filters) ? 1 : 0)
    );
}

export function matchesExpenseFilters(item, filters = EMPTY_EXPENSE_FILTERS) {
    const { currency = null, typeFilter = null, fixedFilter = null } = filters;
    if (currency !== null && item.currency_type !== currency) return false;
    if (typeFilter !== null && item.type !== typeFilter) return false;
    if (fixedFilter !== null && Boolean(item.fixed_expense) !== fixedFilter) return false;
    if (hasCreatedRange(filters)) {
        return inDateRange(item.created_at, filters.createdFrom, filters.createdTo);
    }
    return true;
}

export const filterExpenses = (items, filters) =>
    items.filter((item) => matchesExpenseFilters(item, filters));
