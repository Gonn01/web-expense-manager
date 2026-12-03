import { ExpenseStatus } from '@/utils/enums';
import { inDateRange, orderedRange } from '@/utils/date-range';

export const DateField = { CREATED: 'created', LAST_PAYMENT: 'lastPayment' };

export const EMPTY_DATE_FILTER = { field: DateField.CREATED, from: '', to: '' };

export const hasDateFilter = (filter) => Boolean(filter && (filter.from || filter.to));

export function matchesDateFilter(item, { field, from, to }) {
    const date = field === DateField.LAST_PAYMENT ? item.last_payment_date : item.created_at;
    return Boolean(date) && inDateRange(date, from, to);
}

const shortDate = (iso) => {
    const [, m, d] = iso.split('-');
    return `${d}/${m}`;
};

export const dateFieldLabelKey = (field) =>
    field === DateField.LAST_PAYMENT ? 'dashboard.dateLastPayment' : 'dashboard.dateCreated';

export function dateFilterChip(filter) {
    if (!hasDateFilter(filter)) return null;
    const { from, to } = orderedRange(filter.from, filter.to);
    const fieldKey = dateFieldLabelKey(filter.field);
    if (from && to) {
        return {
            key: 'dashboard.dateChipRange',
            fieldKey,
            values: { from: shortDate(from), to: shortDate(to) },
        };
    }
    return from
        ? { key: 'dashboard.dateChipSince', fieldKey, values: { date: shortDate(from) } }
        : { key: 'dashboard.dateChipUntil', fieldKey, values: { date: shortDate(to) } };
}

export const ENTITY_STARTS_COLLAPSED = true;

const byFavThenDate = (aFav, bFav, aDate, bDate) => {
    if (Boolean(bFav) !== Boolean(aFav)) return bFav ? 1 : -1;
    return new Date(bDate) - new Date(aDate);
};

export const withProgress = (g) => {
    const paid = Number(g.payed_quotas) || 0;
    const total = Number(g.number_of_quotas) || 0;
    return {
        ...g,
        amount: Number(g.amount),
        amount_per_quota: Number(g.amount_per_quota),
        payed_quotas: paid,
        progress: g.fixed_expense
            ? 100
            : total > 0
              ? Math.min((paid / total) * 100, 100)
              : paid === 0
                ? 0
                : 100,
    };
};

export const sortItems = (items) =>
    items.sort((a, b) => byFavThenDate(a.is_favorite, b.is_favorite, a.created_at, b.created_at));

export const sortGroups = (groups) =>
    groups.sort((a, b) =>
        byFavThenDate(
            a.is_favorite,
            b.is_favorite,
            a.items[0]?.created_at ?? a.created_at,
            b.items[0]?.created_at ?? b.created_at,
        ),
    );

export const pendingCountOf = (group) => Number(group?.pending_count) || 0;

export const keepsGroupOnDashboard = (group) =>
    group.items.length > 0 || Boolean(group.is_favorite) || pendingCountOf(group) > 0;

export function buildDashboardGroups(entities) {
    const groups = entities
        .map((entity) => {
            const gastos = Array.isArray(entity.gastos) ? entity.gastos : [];
            return { ...entity, items: sortItems(gastos.map(withProgress)) };
        })
        .filter(keepsGroupOnDashboard);
    return sortGroups(groups);
}

export const isActiveOnDashboard = (g) =>
    g.status === ExpenseStatus.ACTIVE &&
    !g.deleted &&
    (g.fixed_expense || (Number(g.payed_quotas) || 0) < Number(g.number_of_quotas));

function groupFromEntity(entity, items, pendingCount) {
    return {
        id: entity.id,
        name: entity.name,
        is_favorite: entity.is_favorite,
        created_at: entity.created_at,
        pending_count: pendingCount,
        items,
    };
}

export function addCreatedToGroups(groups, gasto, getEntityById) {
    const entityId = String(gasto.financial_entity_id);
    const index = groups.findIndex((g) => String(g.id) === entityId);

    if (gasto.status === ExpenseStatus.PENDING_APPROVAL) {
        if (index >= 0) {
            return groups.map((g, i) =>
                i === index ? { ...g, pending_count: pendingCountOf(g) + 1 } : g,
            );
        }
        const entity = getEntityById(gasto.financial_entity_id);
        if (!entity) return null;
        return sortGroups([...groups, groupFromEntity(entity, [], pendingCountOf(entity) + 1)]);
    }

    if (!isActiveOnDashboard(gasto)) return groups;

    const item = withProgress(gasto);
    if (index >= 0) {
        return sortGroups(
            groups.map((g, i) =>
                i === index ? { ...g, items: sortItems([...g.items, item]) } : g,
            ),
        );
    }

    const entity = getEntityById(gasto.financial_entity_id);
    if (!entity) return null;
    return sortGroups([...groups, groupFromEntity(entity, [item], pendingCountOf(entity))]);
}

export function replaceDashboardGroup(groups, entityId, entities) {
    const others = groups.filter((g) => String(g.id) !== String(entityId));
    const fresh = buildDashboardGroups(entities.filter((e) => String(e.id) === String(entityId)));
    return sortGroups([...others, ...fresh]);
}

export const totalPendingCount = (groups) => groups.reduce((sum, g) => sum + pendingCountOf(g), 0);

export function changePendingCount(groups, entityId, delta) {
    return groups.map((g) =>
        String(g.id) === String(entityId)
            ? { ...g, pending_count: Math.max(0, pendingCountOf(g) + delta) }
            : g,
    );
}

export const receivedCountOf = (group, sharedByEntity) =>
    sharedByEntity?.get(String(group.id))?.received.length ?? 0;

export function withEntitiesToRespond(groups, entities, sharedByEntity) {
    const present = new Set(groups.map((g) => String(g.id)));
    const missing = (entities ?? [])
        .filter(
            (e) =>
                !e.deleted && !present.has(String(e.id)) && receivedCountOf(e, sharedByEntity) > 0,
        )
        .map((e) => ({
            id: e.id,
            name: e.name,
            is_favorite: e.is_favorite,
            created_at: e.created_at,
            pending_count: 0,
            items: [],
        }));
    return missing.length > 0 ? sortGroups([...groups, ...missing]) : groups;
}

export function filterDashboardGroups(
    groups,
    {
        query = '',
        currency = null,
        typeFilter = null,
        fixedFilter = null,
        dateFilter = null,
        settlementActive = false,
        sharedByEntity = null,
    } = {},
) {
    const q = query.trim().toLowerCase();
    const hasDate = hasDateFilter(dateFilter);
    const sinFiltros =
        !q && currency === null && typeFilter === null && fixedFilter === null && !hasDate;

    return groups.flatMap((g) => {
        const matchEntityName = q ? g.name.toLowerCase().includes(q) : false;
        const items = g.items.filter((it) => {
            const matchTitle = q ? matchEntityName || it.name.toLowerCase().includes(q) : true;
            const matchCurrency = currency === null || it.currency_type === currency;
            const matchType = typeFilter === null || it.type === typeFilter;
            const matchFixed = fixedFilter === null || it.fixed_expense === fixedFilter;
            const matchDate = !hasDate || matchesDateFilter(it, dateFilter);
            return matchTitle && matchCurrency && matchType && matchFixed && matchDate;
        });
        const visible =
            items.length > 0 ||
            (!hasDate &&
                (pendingCountOf(g) > 0 || receivedCountOf(g, sharedByEntity) > 0) &&
                (!q || matchEntityName)) ||
            (Boolean(g.is_favorite) && sinFiltros && !settlementActive);
        return visible ? [{ ...g, items }] : [];
    });
}
