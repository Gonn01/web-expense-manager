import { describe, expect, it } from 'vitest';

import {
    clampToToday,
    inDateRange,
    isInvertedRange,
    orderedRange,
    rangeToInstants,
    todayIsoDate,
} from '@/utils/date-range';

describe('isInvertedRange', () => {
    it('detecta un desde posterior al hasta', () => {
        expect(isInvertedRange('2026-02-01', '2026-01-01')).toBe(true);
    });

    it('acepta un rango normal o de un solo día', () => {
        expect(isInvertedRange('2026-01-01', '2026-02-01')).toBe(false);
        expect(isInvertedRange('2026-01-01', '2026-01-01')).toBe(false);
    });

    it('no considera invertido un rango incompleto', () => {
        expect(isInvertedRange('', '2026-01-01')).toBe(false);
        expect(isInvertedRange('2026-01-01', null)).toBe(false);
    });
});

describe('orderedRange', () => {
    it('da vuelta un rango invertido', () => {
        expect(orderedRange('2026-02-01', '2026-01-01')).toEqual({
            from: '2026-01-01',
            to: '2026-02-01',
        });
    });

    it('deja igual un rango correcto', () => {
        expect(orderedRange('2026-01-01', '2026-02-01')).toEqual({
            from: '2026-01-01',
            to: '2026-02-01',
        });
    });
});

describe('inDateRange', () => {
    it('incluye el primer instante del día inicial', () => {
        expect(inDateRange('2026-03-10T00:00:00', '2026-03-10', '2026-03-12')).toBe(true);
    });

    it('incluye el último instante del día final', () => {
        expect(inDateRange('2026-03-12T23:59:59.999', '2026-03-10', '2026-03-12')).toBe(true);
    });

    it('excluye el instante anterior y el posterior al rango', () => {
        expect(inDateRange('2026-03-09T23:59:59.999', '2026-03-10', '2026-03-12')).toBe(false);
        expect(inDateRange('2026-03-13T00:00:00', '2026-03-10', '2026-03-12')).toBe(false);
    });

    it('funciona con el rango invertido', () => {
        expect(inDateRange('2026-03-11T12:00:00', '2026-03-12', '2026-03-10')).toBe(true);
    });

    it('sin límites acepta cualquier fecha válida', () => {
        expect(inDateRange('2026-03-11T12:00:00', '', '')).toBe(true);
    });

    it('aplica un solo límite', () => {
        expect(inDateRange('2026-03-11T12:00:00', '2026-03-12', '')).toBe(false);
        expect(inDateRange('2026-03-11T12:00:00', '', '2026-03-12')).toBe(true);
    });

    it('rechaza una fecha inválida', () => {
        expect(inDateRange('no-es-fecha', '', '')).toBe(false);
    });
});

describe('todayIsoDate', () => {
    it('usa la fecha local con ceros a la izquierda', () => {
        expect(todayIsoDate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
    });
});

describe('clampToToday', () => {
    const now = new Date(2026, 11, 1, 10);

    it('lleva a hoy una fecha posterior', () => {
        expect(clampToToday('2026-12-02', now)).toBe('2026-12-01');
    });

    it('deja igual hoy, una fecha anterior o un valor vacío', () => {
        expect(clampToToday('2026-12-01', now)).toBe('2026-12-01');
        expect(clampToToday('2026-11-30', now)).toBe('2026-11-30');
        expect(clampToToday('', now)).toBe('');
    });
});

describe('rangeToInstants', () => {
    it('manda el día completo en hora local y ordena un rango invertido', () => {
        const range = rangeToInstants('2026-03-20', '2026-03-02');

        expect(new Date(range.from)).toEqual(new Date('2026-03-02T00:00:00'));
        expect(new Date(range.to)).toEqual(new Date('2026-03-20T23:59:59.999'));
    });

    it('deja afuera los extremos vacíos', () => {
        expect(rangeToInstants('', '')).toEqual({ from: undefined, to: undefined });
    });
});
