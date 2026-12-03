import { describe, expect, it } from 'vitest';

import {
    EMPTY_EXPENSE_FILTERS,
    countActiveExpenseFilters,
    filterExpenses,
    matchesExpenseFilters,
    matchesExpenseQuery,
} from '@/utils/expense-filters';

const gasto = (overrides = {}) => ({
    id: 1,
    currency_type: 'ARS',
    type: 'EGRESO',
    fixed_expense: false,
    created_at: '2026-03-10T15:00:00',
    ...overrides,
});

const withFilters = (patch) => ({ ...EMPTY_EXPENSE_FILTERS, ...patch });

describe('countActiveExpenseFilters', () => {
    it('sin filtros devuelve 0', () => {
        expect(countActiveExpenseFilters(EMPTY_EXPENSE_FILTERS)).toBe(0);
    });

    it('cuenta el rango de fecha de creación como un solo filtro', () => {
        expect(
            countActiveExpenseFilters(
                withFilters({
                    currency: 'USD',
                    createdFrom: '2026-01-01',
                    createdTo: '2026-02-01',
                }),
            ),
        ).toBe(2);
        expect(countActiveExpenseFilters(withFilters({ createdTo: '2026-02-01' }))).toBe(1);
    });

    it('cuenta false en frecuencia como filtro activo', () => {
        expect(countActiveExpenseFilters(withFilters({ fixedFilter: false }))).toBe(1);
    });
});

describe('matchesExpenseFilters', () => {
    it('sin filtros deja pasar cualquier gasto', () => {
        expect(matchesExpenseFilters(gasto())).toBe(true);
    });

    it('filtra por moneda, tipo y frecuencia', () => {
        expect(matchesExpenseFilters(gasto(), withFilters({ currency: 'USD' }))).toBe(false);
        expect(matchesExpenseFilters(gasto(), withFilters({ typeFilter: 'INGRESO' }))).toBe(false);
        expect(matchesExpenseFilters(gasto(), withFilters({ fixedFilter: true }))).toBe(false);
        expect(matchesExpenseFilters(gasto(), withFilters({ fixedFilter: false }))).toBe(true);
    });

    it('filtra por fecha de creación incluyendo todo el día final', () => {
        const filters = withFilters({ createdFrom: '2026-03-01', createdTo: '2026-03-10' });
        expect(matchesExpenseFilters(gasto(), filters)).toBe(true);
        expect(matchesExpenseFilters(gasto({ created_at: '2026-03-11T00:00:00' }), filters)).toBe(
            false,
        );
    });

    it('acepta un rango abierto e invierte uno al revés', () => {
        expect(matchesExpenseFilters(gasto(), withFilters({ createdFrom: '2026-03-11' }))).toBe(
            false,
        );
        expect(
            matchesExpenseFilters(
                gasto(),
                withFilters({ createdFrom: '2026-03-31', createdTo: '2026-03-01' }),
            ),
        ).toBe(true);
    });

    it('con rango de fecha descarta un gasto sin fecha de creación', () => {
        expect(
            matchesExpenseFilters(
                gasto({ created_at: null }),
                withFilters({ createdFrom: '2026-01-01' }),
            ),
        ).toBe(false);
    });
});

describe('filterExpenses', () => {
    it('devuelve solo los gastos que cumplen todos los filtros', () => {
        const items = [
            gasto({ id: 1 }),
            gasto({ id: 2, currency_type: 'USD' }),
            gasto({ id: 3, created_at: '2025-12-31T10:00:00' }),
        ];
        const visibles = filterExpenses(
            items,
            withFilters({ currency: 'ARS', createdFrom: '2026-01-01' }),
        );
        expect(visibles.map((g) => g.id)).toEqual([1]);
    });

    it('combina la búsqueda por nombre con los filtros', () => {
        const items = [
            gasto({ id: 1, name: 'Préstamo personal' }),
            gasto({ id: 2, name: 'Préstamo auto', currency_type: 'USD' }),
            gasto({ id: 3, name: 'Alquiler' }),
        ];
        expect(filterExpenses(items, withFilters({}), '  PRÉSTAMO ').map((g) => g.id)).toEqual([
            1, 2,
        ]);
        expect(
            filterExpenses(items, withFilters({ currency: 'ARS' }), 'préstamo').map((g) => g.id),
        ).toEqual([1]);
    });
});

describe('matchesExpenseQuery', () => {
    it('sin texto deja pasar cualquier gasto', () => {
        expect(matchesExpenseQuery(gasto({ name: 'Alquiler' }), '   ')).toBe(true);
    });

    it('busca sin distinguir mayúsculas en el nombre del gasto', () => {
        expect(matchesExpenseQuery(gasto({ name: 'Cuota Gimnasio' }), 'gimna')).toBe(true);
        expect(matchesExpenseQuery(gasto({ name: 'Cuota Gimnasio' }), 'luz')).toBe(false);
    });
});
