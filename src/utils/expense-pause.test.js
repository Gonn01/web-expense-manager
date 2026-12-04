import { describe, it, expect } from 'vitest';
import { canPause, isPauseRequest } from './expense-pause';

const activo = { status: 'ACTIVE', fixed_expense: false, payed_quotas: 1, number_of_quotas: 3 };

describe('canPause', () => {
    it('permite pausar un gasto activo con cuotas por pagar', () => {
        expect(canPause(activo)).toBe(true);
    });

    it('permite pausar un gasto fijo aunque tenga pagos', () => {
        expect(canPause({ ...activo, fixed_expense: true, payed_quotas: 10 })).toBe(true);
    });

    it('no permite pausar un gasto finalizado', () => {
        expect(canPause({ ...activo, payed_quotas: 3 })).toBe(false);
    });

    it('permite pausar un gasto compartido aceptado, pero no uno sin aceptar', () => {
        expect(canPause({ ...activo, was_shared: true })).toBe(true);
        expect(canPause({ ...activo, status: 'PENDING_APPROVAL' })).toBe(false);
    });

    it('no permite pausar con una edición pedida o pagos por confirmar', () => {
        expect(canPause({ ...activo, pending_edit_request: { id: 1 } })).toBe(false);
        expect(canPause({ ...activo, pending_quotas: 1 })).toBe(false);
    });

    it('reconoce un pedido de pausa o reanudación entre los cambios de una edición', () => {
        expect(isPauseRequest({ paused: true })).toBe(true);
        expect(isPauseRequest({ paused: false })).toBe(true);
        expect(isPauseRequest({ amount: 10 })).toBe(false);
    });

    it('no permite pausar un gasto dado de baja', () => {
        expect(canPause({ ...activo, deleted: true })).toBe(false);
        expect(canPause(null)).toBe(false);
    });
});
