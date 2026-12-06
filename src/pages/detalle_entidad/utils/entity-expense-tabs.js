import { ExpenseStatus } from '@/utils/enums';

export const ENTITY_LIST_TABS = Object.freeze(['activos', 'finalizados', 'eliminados', 'pausados']);

export const EMPTY_ENTITY_COUNTS = Object.freeze({
    activos: 0,
    finalizados: 0,
    eliminados: 0,
    pausados: 0,
});

export function entityExpenseState(gasto) {
    if (!gasto) return null;
    if (gasto.deleted && gasto.is_paused) return 'pausados';
    if (gasto.deleted) return 'eliminados';
    if (gasto.status && gasto.status !== ExpenseStatus.ACTIVE) return null;
    const pending = Number(gasto.payed_quotas ?? 0) < Number(gasto.number_of_quotas ?? 0);
    return gasto.fixed_expense || pending ? 'activos' : 'finalizados';
}

export function moveEntityCount(counts, from, to) {
    const next = { ...EMPTY_ENTITY_COUNTS, ...counts };
    if (from === to) return next;
    if (from in next) next[from] = Math.max(0, next[from] - 1);
    if (to in next) next[to] += 1;
    return next;
}

const ENTITY_LIST_DESCENDING = Object.freeze({
    activos: false,
    finalizados: false,
    eliminados: true,
    pausados: true,
});

function compareCreated(a, b) {
    const byDate = new Date(a.created_at ?? 0) - new Date(b.created_at ?? 0);
    return byDate !== 0 ? byDate : Number(a.id) - Number(b.id);
}

export function placeInLoadedPage(items, gasto, estado, hasMore) {
    const sign = ENTITY_LIST_DESCENDING[estado] ? -1 : 1;
    const rest = items.filter((item) => String(item.id) !== String(gasto.id));
    const index = rest.findIndex((item) => sign * compareCreated(gasto, item) < 0);
    if (index === -1) return hasMore ? rest : [...rest, gasto];
    return [...rest.slice(0, index), gasto, ...rest.slice(index)];
}
