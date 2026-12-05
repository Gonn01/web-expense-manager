import { describe, expect, it } from 'vitest';
import {
    eventComment,
    eventConfig,
    eventDate,
    eventTitle,
    revertDialog,
} from './historial-eventos';

const creacion = { id: 1, movement_type: 'CREATION', created_at: '2026-03-01T10:00:00' };
const pago = {
    id: 2,
    movement_type: 'PAYMENT',
    payment_date: '2026-03-10T23:30:00',
    created_at: '2026-04-20T09:00:00',
};
const pagoSinFecha = { id: 3, movement_type: 'PAYMENT', created_at: '2026-03-15T12:00:00' };
const edicion = { id: 4, movement_type: 'EDITED', created_at: '2026-03-31T23:59:59' };
const reembolso = {
    id: 5,
    movement_type: 'REFUND',
    payment_date: '2026-05-02T08:00:00',
    created_at: '2026-03-05T08:00:00',
};

describe('eventDate', () => {
    it('usa payment_date en los eventos de pago', () => {
        expect(eventDate(pago)).toBe(pago.payment_date);
        expect(eventDate(reembolso)).toBe(reembolso.payment_date);
    });

    it('usa created_at en un pago sin payment_date', () => {
        expect(eventDate(pagoSinFecha)).toBe(pagoSinFecha.created_at);
    });

    it('usa created_at en los eventos que no son pagos', () => {
        expect(eventDate(creacion)).toBe(creacion.created_at);
    });

    it('muestra el envío en su fecha y la aprobación en la fecha en que se resolvió', () => {
        const fechas = { payment_date: '2026-11-10T10:00:00', created_by_user_id: 2 };
        const enviado = {
            ...fechas,
            movement_type: 'PAYMENT_REQUESTED',
            created_at: '2026-11-10T10:00:00',
        };
        const aprobado = {
            ...fechas,
            movement_type: 'PAYMENT',
            created_at: '2026-11-12T18:00:00',
        };
        const rechazado = { ...aprobado, movement_type: 'PAYMENT_REJECTED' };

        expect(eventDate(enviado)).toBe('2026-11-10T10:00:00');
        expect(eventDate(aprobado)).toBe('2026-11-12T18:00:00');
        expect(eventDate(rechazado)).toBe('2026-11-12T18:00:00');
    });
});

describe('eventTitle', () => {
    const gasto = { fixed_expense: false, number_of_quotas: 6 };

    it('nombra a quien hizo cada paso', () => {
        const enviado = { movement_type: 'PAYMENT_REQUESTED', created_by_user_id: 2 };

        expect(
            eventTitle(enviado, gasto, { number: 3, counterpartyName: 'María', currentUserId: 2 }),
        ).toBe('Cuota 3 de 6 · enviado por vos');
        expect(
            eventTitle(enviado, gasto, { number: 3, counterpartyName: 'María', currentUserId: 1 }),
        ).toBe('Cuota 3 de 6 · enviado por María');
    });

    it('muestra quién compartió el gasto según quién lo mira', () => {
        const compartido = { movement_type: 'SHARED_SENT', created_by_user_id: 2 };

        expect(eventTitle(compartido, gasto, { counterpartyName: 'María', currentUserId: 2 })).toBe(
            'Gasto compartido con María',
        );
        expect(eventTitle(compartido, gasto, { counterpartyName: 'María', currentUserId: 1 })).toBe(
            'María te compartió este gasto',
        );
    });

    it('muestra el pago recibido con su cuota solo cuando ya está confirmado', () => {
        const recibido = { movement_type: 'PAYMENT_RECEIVED', created_by_user_id: 2 };

        expect(eventTitle(recibido, gasto, { number: 3, counterpartyName: 'María' })).toBe(
            'Cuota 3 de 6 · recibido de María',
        );
        expect(eventTitle(recibido, gasto, { counterpartyName: 'María' })).toBe(
            'Pago recibido de María',
        );
    });
});

describe('dejó de ser compartido', () => {
    const movimiento = { id: 9, movement_type: 'UNSHARED', created_at: '2026-11-28T10:00:00' };
    const gasto = { type: 'EGRESO' };

    it('tiene etiqueta y título propios', () => {
        expect(eventConfig(movimiento, gasto).label).toBe('Individual');
        expect(eventTitle(movimiento, gasto, {})).toBe('Dejó de ser compartido');
    });
});

describe('eventComment', () => {
    it('devuelve el comentario de un pago', () => {
        expect(eventComment({ ...pago, comment: '  pagado en efectivo ' })).toBe(
            'pagado en efectivo',
        );
        expect(
            eventComment({
                id: 9,
                movement_type: 'PAYMENT_RECEIVED',
                comment: 'transferencia del 5/12',
            }),
        ).toBe('transferencia del 5/12');
    });

    it('no devuelve nada si el pago no tiene comentario', () => {
        expect(eventComment(pago)).toBeNull();
        expect(eventComment({ ...pago, comment: '   ' })).toBeNull();
    });

    it('ignora el comentario de un evento que no es un pago', () => {
        expect(eventComment({ ...edicion, comment: 'x' })).toBeNull();
    });
});

describe('revertDialog', () => {
    const gasto = { id: 10, name: 'Netflix', fixed_expense: false, number_of_quotas: 3 };

    it('al revertir un pago propio avisa cómo queda en el historial de sesiones, sin depender de la sesión', () => {
        const dialog = revertDialog({ movement: pago, gasto, number: 1 });

        expect(dialog.message).toContain('reembolso');
        expect(dialog.message).toContain('historial de sesiones va a figurar como revertido');
    });

    it('en un gasto compartido pide la reversión a la otra persona', () => {
        const dialog = revertDialog({
            movement: pago,
            gasto: { ...gasto, shared_counterparty: { name: 'Beto' } },
            number: 1,
            counterpartyName: 'Beto',
        });

        expect(dialog.message).toContain('Beto');
        expect(dialog.message).not.toContain('historial de sesiones');
    });
});
