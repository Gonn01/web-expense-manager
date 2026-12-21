import { describe, expect, it } from 'vitest';
import {
    ENTITY_STARTS_COLLAPSED,
    addCreatedToGroups,
    allMarked,
    entityDecisionOf,
    buildDashboardGroups,
    changePendingCount,
    filterDashboardGroups,
    keepsGroupOnDashboard,
    receivedCountOf,
    replaceDashboardGroup,
    totalPendingCount,
    unmarkedItems,
    withEntitiesToRespond,
} from './dashboard-groups';
import { pendingApprovalLabel } from './pending-approval-text';

const gasto = (overrides = {}) => ({
    id: 10,
    name: 'Préstamo',
    amount: 1000,
    amount_per_quota: 100,
    number_of_quotas: 10,
    payed_quotas: 2,
    currency_type: 'ARS',
    type: 'EGRESO',
    fixed_expense: false,
    created_at: '2026-03-01T10:00:00Z',
    ...overrides,
});

const soloPendientes = {
    id: 1,
    name: 'Juan',
    is_favorite: false,
    created_at: '2026-01-01T00:00:00Z',
    pending_count: 1,
    gastos: [],
};
const conGastos = {
    id: 2,
    name: 'Banco',
    is_favorite: false,
    created_at: '2026-01-01T00:00:00Z',
    pending_count: 0,
    gastos: [gasto()],
};
const vacia = {
    id: 3,
    name: 'Vacía',
    is_favorite: false,
    created_at: '2026-01-01T00:00:00Z',
    pending_count: 0,
    gastos: [],
};
const favoritaVacia = { ...vacia, id: 4, name: 'Favorita', is_favorite: true };

const ids = (groups) => groups.map((g) => g.id);

describe('buildDashboardGroups', () => {
    it('conserva una entidad con 0 gastos activos y pending_count = 1', () => {
        const groups = buildDashboardGroups([soloPendientes]);
        expect(ids(groups)).toEqual([1]);
        expect(groups[0].items).toEqual([]);
        expect(groups[0].pending_count).toBe(1);
    });

    it('descarta una entidad sin gastos, sin pendientes y no favorita', () => {
        expect(ids(buildDashboardGroups([vacia, conGastos, favoritaVacia]))).toEqual(
            expect.arrayContaining([2, 4]),
        );
        expect(ids(buildDashboardGroups([vacia]))).toEqual([]);
    });
});

describe('keepsGroupOnDashboard', () => {
    it('mantiene el grupo si se queda sin gastos pero tiene pendientes', () => {
        expect(keepsGroupOnDashboard({ items: [], pending_count: 2 })).toBe(true);
        expect(keepsGroupOnDashboard({ items: [], pending_count: 0 })).toBe(false);
    });
});

describe('filterDashboardGroups', () => {
    const groups = buildDashboardGroups([soloPendientes, conGastos]);

    it('sin filtros muestra la entidad que solo tiene pendientes', () => {
        expect(ids(filterDashboardGroups(groups))).toEqual(expect.arrayContaining([1, 2]));
    });

    it('los filtros de moneda, tipo, frecuencia y fecha de creación no la ocultan', () => {
        const visibles = filterDashboardGroups(groups, {
            currency: 'USD',
            typeFilter: 'INGRESO',
            fixedFilter: true,
            createdFrom: '2027-01-01',
        });
        expect(ids(visibles)).toEqual([1]);
    });

    it('el filtro por fecha de creación deja solo los gastos creados en el rango', () => {
        const dentro = filterDashboardGroups(groups, {
            createdFrom: '2026-02-01',
            createdTo: '2026-03-31',
        });
        expect(dentro.find((g) => g.id === 2).items).toHaveLength(1);

        const fuera = filterDashboardGroups(groups, { createdTo: '2026-02-01' });
        expect(ids(fuera)).toEqual([1]);
    });

    it('una favorita sin gastos se oculta con un rango de fechas aplicado', () => {
        const conFavorita = buildDashboardGroups([favoritaVacia]);
        expect(ids(filterDashboardGroups(conFavorita))).toEqual([4]);
        expect(ids(filterDashboardGroups(conFavorita, { createdFrom: '2026-01-01' }))).toEqual([]);
    });

    it('la sesión de pago no la oculta', () => {
        expect(ids(filterDashboardGroups(groups, { settlementActive: true }))).toContain(1);
    });

    it('el buscador la muestra solo si coincide el nombre de la entidad', () => {
        expect(ids(filterDashboardGroups(groups, { query: 'jua' }))).toEqual([1]);
        expect(ids(filterDashboardGroups(groups, { query: 'préstamo' }))).toEqual([2]);
    });
});

describe('addCreatedToGroups', () => {
    const entity = { id: 1, name: 'Juan', is_favorite: false, pending_count: 0 };
    const getEntityById = (id) => (String(id) === '1' ? entity : null);

    it('un gasto pendiente en una entidad que no está agrega su grupo', () => {
        const next = addCreatedToGroups(
            [],
            gasto({ status: 'PENDING_APPROVAL', financial_entity_id: 1 }),
            getEntityById,
        );
        expect(ids(next)).toEqual([1]);
        expect(next[0].items).toEqual([]);
        expect(next[0].pending_count).toBe(1);
    });

    it('un gasto pendiente en una entidad existente suma al contador sin agregar items', () => {
        const groups = buildDashboardGroups([soloPendientes]);
        const next = addCreatedToGroups(
            groups,
            gasto({ status: 'PENDING_APPROVAL', financial_entity_id: 1 }),
            getEntityById,
        );
        expect(next[0].pending_count).toBe(2);
        expect(next[0].items).toEqual([]);
    });
});

describe('changePendingCount', () => {
    it('resta al responder y no baja de cero', () => {
        const groups = buildDashboardGroups([soloPendientes]);
        expect(changePendingCount(groups, 1, -1)[0].pending_count).toBe(0);
        expect(changePendingCount(groups, 1, -5)[0].pending_count).toBe(0);
    });
});

describe('replaceDashboardGroup', () => {
    it('reemplaza solo el grupo de esa entidad con los datos nuevos', () => {
        const groups = buildDashboardGroups([soloPendientes, conGastos]);
        const aprobado = { ...soloPendientes, pending_count: 0, gastos: [gasto({ id: 11 })] };

        const next = replaceDashboardGroup(groups, 1, [aprobado]);

        expect(ids(next)).toEqual(expect.arrayContaining([1, 2]));
        expect(next.find((g) => g.id === 1).items.map((it) => it.id)).toEqual([11]);
        expect(next.find((g) => g.id === 1).pending_count).toBe(0);
        expect(next.find((g) => g.id === 2)).toBe(groups.find((g) => g.id === 2));
    });

    it('quita el grupo si la entidad ya no tiene nada para mostrar', () => {
        const groups = buildDashboardGroups([soloPendientes, conGastos]);
        const sinNada = { ...soloPendientes, pending_count: 0 };

        expect(ids(replaceDashboardGroup(groups, 1, [sinNada]))).toEqual([2]);
        expect(ids(replaceDashboardGroup(groups, 1, []))).toEqual([2]);
    });

    it('totalPendingCount suma los pendientes de todos los grupos', () => {
        const groups = buildDashboardGroups([soloPendientes, { ...conGastos, pending_count: 2 }]);
        expect(totalPendingCount(groups)).toBe(3);
    });
});

describe('pendingApprovalLabel', () => {
    it('usa singular y plural', () => {
        expect(pendingApprovalLabel(1)).toBe('1 gasto esperando respuesta');
        expect(pendingApprovalLabel(3)).toBe('3 gastos esperando respuesta');
    });
});

describe('estado inicial de las entidades del dashboard', () => {
    it('arrancan cerradas al entrar', () => {
        expect(ENTITY_STARTS_COLLAPSED).toBe(true);
    });
});

describe('entityDecisionOf', () => {
    const normal = gasto({ id: 1 });
    const postponed = gasto({ id: 2, is_postponed: true });

    it('sin gastos o con alguno sin decidir no hay decisión', () => {
        expect(entityDecisionOf([], {})).toBeNull();
        expect(entityDecisionOf([normal, postponed], {})).toBeNull();
    });

    it('distingue toda marcada, toda postergada y mixta', () => {
        expect(entityDecisionOf([normal], { 1: {} })).toBe('marked');
        expect(entityDecisionOf([postponed], {})).toBe('postponed');
        expect(entityDecisionOf([normal, postponed], { 1: {} })).toBe('mixed');
    });
});

describe('allMarked', () => {
    const items = [gasto({ id: 1 }), gasto({ id: 2 }), gasto({ id: 3, is_postponed: true })];

    it('is true when every non-postponed expense is marked', () => {
        expect(allMarked(items, { 1: {}, 2: {} })).toBe(true);
    });

    it('is false when an expense is still unmarked', () => {
        expect(allMarked(items, { 1: {} })).toBe(false);
    });

    it('is false when there are only postponed expenses', () => {
        expect(allMarked([gasto({ id: 3, is_postponed: true })], {})).toBe(false);
    });
});

describe('unmarkedItems', () => {
    it('leaves out the expenses already marked in the session', () => {
        const items = [gasto({ id: 1 }), gasto({ id: 2 })];
        expect(unmarkedItems(items, { 1: { checked_at: null } }).map((it) => it.id)).toEqual([2]);
    });
});

describe('gastos recibidos para responder en el dashboard', () => {
    const sharedByEntity = new Map([
        ['3', { received: [{ id: 90 }, { id: 91 }], sent: [] }],
        ['2', { received: [{ id: 92 }], sent: [] }],
    ]);

    it('cuenta los recibidos de cada entidad', () => {
        expect(receivedCountOf({ id: 3 }, sharedByEntity)).toBe(2);
        expect(receivedCountOf({ id: 1 }, sharedByEntity)).toBe(0);
        expect(receivedCountOf({ id: 1 }, null)).toBe(0);
    });

    it('suma las entidades que solo tienen gastos para responder', () => {
        const groups = buildDashboardGroups([conGastos]);
        const result = withEntitiesToRespond(groups, [conGastos, vacia], sharedByEntity);

        expect(ids(result)).toEqual(expect.arrayContaining([2, 3]));
        expect(result.find((g) => g.id === 3).items).toEqual([]);
    });

    it('no duplica una entidad que ya estaba ni agrega una eliminada', () => {
        const groups = buildDashboardGroups([conGastos]);
        const result = withEntitiesToRespond(
            groups,
            [conGastos, { ...vacia, deleted: true }],
            sharedByEntity,
        );

        expect(ids(result)).toEqual([2]);
    });

    it('una entidad con gastos para responder sigue visible con filtros, salvo la búsqueda', () => {
        const groups = withEntitiesToRespond([], [vacia], sharedByEntity);

        expect(ids(filterDashboardGroups(groups, { sharedByEntity, currency: 'USD' }))).toEqual([
            3,
        ]);
        expect(ids(filterDashboardGroups(groups, { sharedByEntity, query: 'vac' }))).toEqual([3]);
        expect(ids(filterDashboardGroups(groups, { sharedByEntity, query: 'otra' }))).toEqual([]);
    });
});
