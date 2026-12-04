import { inDateRange, rangeToInstants } from '@/utils/date-range';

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

export function matchesExpenseQuery(item, query = '') {
    const q = query.trim().toLowerCase();
    return !q || (item.name ?? '').toLowerCase().includes(q);
}

export const filterExpenses = (items, filters, query = '') =>
    items.filter(
        (item) => matchesExpenseQuery(item, query) && matchesExpenseFilters(item, filters),
    );

export function expenseFilterParams(filters = EMPTY_EXPENSE_FILTERS, query = '') {
    const { currency = null, typeFilter = null, fixedFilter = null } = filters;
    const created = rangeToInstants(filters.createdFrom, filters.createdTo);
    const q = query.trim();
    return {
        q: q || undefined,
        currency: currency ?? undefined,
        type: typeFilter ?? undefined,
        fixed: fixedFilter === null || fixedFilter === undefined ? undefined : String(fixedFilter),
        created_from: created.from,
        created_to: created.to,
    };
}

export const EMPTY_EXPENSE_FACETS = Object.freeze({
    total: 0,
    fixed: 0,
    variable: 0,
    currencies: Object.freeze({}),
});

export function expenseFacets(items = []) {
    const currencies = {};
    let fixed = 0;
    for (const item of items) {
        if (item.fixed_expense === true) fixed += 1;
        currencies[item.currency_type] = (currencies[item.currency_type] ?? 0) + 1;
    }
    return {
        total: items.length,
        fixed,
        variable: items.filter((item) => item.fixed_expense === false).length,
        currencies,
    };
}
