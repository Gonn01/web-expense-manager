import { describe, expect, it } from 'vitest';

import { validateExpenseForm } from './validate-expense';

const valid = { entity: 1, name: 'Alquiler', amount: '100' };

describe('validateExpenseForm', () => {
    it('al crear exige elegir el tipo, antes que el resto de los campos', () => {
        const errors = validateExpenseForm({ requireType: true, type: null });
        expect(errors.type).toBeTruthy();
        expect(Object.keys(errors)[0]).toBe('type');
    });

    it('con el tipo elegido no marca error de tipo', () => {
        expect(validateExpenseForm({ ...valid, requireType: true, type: 'EGRESO' })).toEqual({});
        expect(validateExpenseForm({ ...valid, requireType: true, type: 'INGRESO' })).toEqual({});
    });

    it('sin requireType no valida el tipo, como al editar', () => {
        expect(validateExpenseForm(valid)).toEqual({});
    });
});
