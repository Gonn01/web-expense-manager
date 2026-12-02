import { describe, expect, it } from 'vitest';
import {
    DateField,
    EMPTY_DATE_FILTER,
    ENTITY_STARTS_COLLAPSED,
    addCreatedToGroups,
    buildDashboardGroups,
    changePendingCount,
    dateFilterChip,
    filterDashboardGroups,
    hasDateFilter,
    keepsGroupOnDashboard,
    receivedCountOf,
    replaceDashboardGroup,
    totalPendingCount,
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

    it('los filtros de moneda, tipo y frecuencia no la ocultan', () => {
        const visibles = filterDashboardGroups(groups, {
            currency: 'USD',
            typeFilter: 'INGRESO',
            fixedFilter: true,
        });
        expect(ids(visibles)).toEqual([1]);
    });

    it('el modo hacer cuentas no la oculta', () => {
        expect(ids(filterDashboardGroups(groups, { settlementActive: true }))).toContain(1);
    });

    it('el buscador la muestra solo si coincide el nombre de la entidad', () => {
        expect(ids(filterDashboardGroups(groups, { query: 'jua' }))).toEqual([1]);
        expect(ids(filterDashboardGroups(groups, { query: 'préstamo' }))).toEqual([2]);
    });
});

describe('filtro de fecha del dashboard', () => {
    const groups = buildDashboardGroups([
        soloPendientes,
        conGastos,
        {
            ...vacia,
            id: 5,
            name: 'Tarjeta',
            gastos: [
                gasto({ id: 20, created_at: '2026-11-10T12:00:00Z', last_payment_date: null }),
                gasto({
                    id: 21,
                    created_at: '2026-02-01T12:00:00Z',
                    last_payment_date: '2026-11-15T12:00:00Z',
                }),
            ],
        },
        favoritaVacia,
    ]);
    const itemIds = (gs) => gs.flatMap((g) => g.items.map((it) => it.id));

    it('por creación deja solo los gastos del rango y oculta las entidades sin gastos', () => {
        const visibles = filterDashboardGroups(groups, {
            dateFilter: { field: DateField.CREATED, from: '2026-11-01', to: '2026-11-30' },
        });
        expect(ids(visibles)).toEqual([5]);
        expect(itemIds(visibles)).toEqual([20]);
    });

    it('por último pago excluye los gastos sin pagos', () => {
        const visibles = filterDashboardGroups(groups, {
            dateFilter: { field: DateField.LAST_PAYMENT, from: '2026-11-01', to: '' },
        });
        expect(itemIds(visibles)).toEqual([21]);
    });

    it('acepta solo «Hasta» y se combina con el buscador', () => {
        const visibles = filterDashboardGroups(groups, {
            query: 'banco',
            dateFilter: { field: DateField.CREATED, from: '', to: '2026-03-31' },
        });
        expect(itemIds(visibles)).toEqual([10]);
    });

    it('sin desde ni hasta no filtra', () => {
        expect(hasDateFilter(EMPTY_DATE_FILTER)).toBe(false);
        expect(ids(filterDashboardGroups(groups, { dateFilter: EMPTY_DATE_FILTER }))).toEqual(
            expect.arrayContaining([1, 2, 4, 5]),
        );
    });

    it('arma la etiqueta con el rango ordenado o con un solo extremo', () => {
        expect(
            dateFilterChip({ field: DateField.CREATED, from: '2026-11-30', to: '2026-11-01' }),
        ).toEqual({
            key: 'dashboard.dateChipRange',
            fieldKey: 'dashboard.dateCreated',
            values: { from: '01/11', to: '30/11' },
        });
        expect(
            dateFilterChip({ field: DateField.LAST_PAYMENT, from: '', to: '2026-11-30' }),
        ).toEqual({
            key: 'dashboard.dateChipUntil',
            fieldKey: 'dashboard.dateLastPayment',
            values: { date: '30/11' },
        });
        expect(dateFilterChip(EMPTY_DATE_FILTER)).toBeNull();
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
