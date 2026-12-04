import { describe, expect, it } from 'vitest';
import { entityExpenseState, moveEntityCount, placeInLoadedPage } from './entity-expense-tabs';

describe('entityExpenseState', () => {
    it('ubica cada gasto en la misma pestaña que la API', () => {
        expect(entityExpenseState({ payed_quotas: 1, number_of_quotas: 3 })).toBe('activos');
        expect(entityExpenseState({ payed_quotas: 3, number_of_quotas: 3 })).toBe('finalizados');
        expect(
            entityExpenseState({ payed_quotas: 9, number_of_quotas: 1, fixed_expense: true }),
        ).toBe('activos');
        expect(entityExpenseState({ deleted: true, payed_quotas: 0, number_of_quotas: 1 })).toBe(
            'eliminados',
        );
        expect(
            entityExpenseState({
                deleted: true,
                is_paused: true,
                payed_quotas: 0,
                number_of_quotas: 1,
            }),
        ).toBe('pausados');
        expect(entityExpenseState({ status: 'PENDING_APPROVAL', number_of_quotas: 1 })).toBeNull();
    });
});

describe('moveEntityCount', () => {
    it('pasa un gasto de una pestaña a otra sin bajar de cero', () => {
        const counts = { activos: 2, finalizados: 0, eliminados: 0, pausados: 0 };

        expect(moveEntityCount(counts, 'activos', 'finalizados')).toEqual({
            activos: 1,
            finalizados: 1,
            eliminados: 0,
            pausados: 0,
        });
        expect(moveEntityCount(counts, 'eliminados', 'activos')).toEqual({
            activos: 3,
            finalizados: 0,
            eliminados: 0,
            pausados: 0,
        });
        expect(moveEntityCount(counts, 'activos', 'pausados')).toMatchObject({
            activos: 1,
            pausados: 1,
        });
        expect(moveEntityCount(counts, null, 'activos').activos).toBe(3);
        expect(moveEntityCount(counts, 'activos', 'activos')).toEqual(counts);
    });
});

describe('placeInLoadedPage', () => {
    const gasto = (id, day) => ({
        id,
        created_at: `2026-03-${String(day).padStart(2, '0')}T10:00:00Z`,
    });
    const ids = (items) => items.map((item) => item.id);

    it('inserta en orden ascendente dentro de lo ya cargado', () => {
        const items = [gasto(1, 1), gasto(3, 3)];
        expect(ids(placeInLoadedPage(items, gasto(2, 2), 'activos', true))).toEqual([1, 2, 3]);
    });

    it('no agrega un gasto que cae después de lo cargado si quedan páginas', () => {
        const items = [gasto(1, 1), gasto(2, 2)];
        expect(ids(placeInLoadedPage(items, gasto(9, 9), 'activos', true))).toEqual([1, 2]);
        expect(ids(placeInLoadedPage(items, gasto(9, 9), 'activos', false))).toEqual([1, 2, 9]);
    });

    it('en eliminados respeta el orden descendente', () => {
        const items = [gasto(5, 5), gasto(1, 1)];
        expect(ids(placeInLoadedPage(items, gasto(3, 3), 'eliminados', true))).toEqual([5, 3, 1]);
    });

    it('no duplica un gasto que ya estaba', () => {
        const items = [gasto(1, 1), gasto(2, 2)];
        expect(ids(placeInLoadedPage(items, gasto(2, 2), 'activos', false))).toEqual([1, 2]);
    });
});
