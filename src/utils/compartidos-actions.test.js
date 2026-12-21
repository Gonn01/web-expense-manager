import { describe, expect, it } from 'vitest';
import {
    CompartidoAction,
    applyCompartidoAction,
    compartidosCounters,
    needsRevalidation,
} from './compartidos-actions';

const estado = () => ({
    compartidos: {
        recibidos: [
            { id: 30, status: 'PENDING_APPROVAL' },
            { id: 31, status: 'PENDING_APPROVAL' },
        ],
        emitidos: [
            { id: 20, copy_status: 'REJECTED' },
            { id: 21, copy_status: 'PENDING_APPROVAL' },
        ],
    },
    pagos: {
        porConfirmar: [{ movement_id: 500 }, { movement_id: 501 }],
        esperando: [{ movement_id: 600, purchase_id: 77 }],
    },
    reversiones: { porConfirmar: [{ movement_id: 700 }], esperando: [{ movement_id: 800 }] },
    ediciones: { porConfirmar: [{ id: 9 }], esperando: [{ id: 10 }] },
});

describe('applyCompartidoAction', () => {
    it('aprobar quita solo la tarjeta aprobada y deja el resto igual', () => {
        const antes = estado();
        const despues = applyCompartidoAction(antes, CompartidoAction.APROBAR, 30);

        expect(despues.compartidos.recibidos.map((r) => r.id)).toEqual([31]);
        expect(despues.compartidos.emitidos).toBe(antes.compartidos.emitidos);
        expect(despues.pagos).toBe(antes.pagos);
    });

    it('rechazar deja la tarjeta como rechazada', () => {
        const despues = applyCompartidoAction(estado(), CompartidoAction.RECHAZAR, 31);

        expect(despues.compartidos.recibidos.find((r) => r.id === 31).status).toBe('REJECTED');
    });

    it('reintentar vuelve el enviado a pendiente y descartar lo quita', () => {
        const reintentado = applyCompartidoAction(estado(), CompartidoAction.REINTENTAR, 20);
        expect(reintentado.compartidos.emitidos[0].copy_status).toBe('PENDING_APPROVAL');

        const descartado = applyCompartidoAction(estado(), CompartidoAction.DESCARTAR, 20);
        expect(descartado.compartidos.emitidos.map((e) => e.id)).toEqual([21]);
    });

    it('retirar un enviado pendiente lo quita junto con sus pagos esperando confirmación', () => {
        const base = estado();
        base.pagos.esperando.push({ movement_id: 601, purchase_id: 21 });

        const retirado = applyCompartidoAction(base, CompartidoAction.RETIRAR, 21);

        expect(retirado.compartidos.emitidos.map((e) => e.id)).toEqual([20]);
        expect(retirado.pagos.esperando.map((p) => p.movement_id)).toEqual([600]);
        expect(needsRevalidation(base, CompartidoAction.RETIRAR, 21)).toBe(false);
    });

    it('confirmar o rechazar un pago lo quita de por confirmar; retirar, de esperando', () => {
        expect(
            applyCompartidoAction(estado(), CompartidoAction.CONFIRMAR_PAGO, 500).pagos
                .porConfirmar,
        ).toEqual([{ movement_id: 501 }]);
        expect(
            applyCompartidoAction(estado(), CompartidoAction.RECHAZAR_PAGO, 501).pagos.porConfirmar,
        ).toEqual([{ movement_id: 500 }]);
        expect(
            applyCompartidoAction(estado(), CompartidoAction.RETIRAR_PAGO, 600).pagos.esperando,
        ).toEqual([]);
    });

    it('responder o cancelar una reversión o una edición quita su tarjeta', () => {
        expect(
            applyCompartidoAction(estado(), CompartidoAction.ACEPTAR_REVERSION, 700).reversiones
                .porConfirmar,
        ).toEqual([]);
        expect(
            applyCompartidoAction(estado(), CompartidoAction.CANCELAR_REVERSION, 800).reversiones
                .esperando,
        ).toEqual([]);
        expect(
            applyCompartidoAction(estado(), CompartidoAction.APROBAR_EDICION, 9).ediciones
                .porConfirmar,
        ).toEqual([]);
        expect(
            applyCompartidoAction(estado(), CompartidoAction.CANCELAR_EDICION, 10).ediciones
                .esperando,
        ).toEqual([]);
    });
});

describe('compartidosCounters', () => {
    it('baja el contador de gastos al aprobar o rechazar un recibido', () => {
        expect(compartidosCounters(estado()).gastos).toBe(3);
        const aprobado = applyCompartidoAction(estado(), CompartidoAction.APROBAR, 30);
        expect(compartidosCounters(aprobado).gastos).toBe(2);
        const rechazado = applyCompartidoAction(aprobado, CompartidoAction.RECHAZAR, 31);
        expect(compartidosCounters(rechazado).gastos).toBe(1);
    });

    it('baja el contador de pagos al responder un pago, una reversión o una edición', () => {
        expect(compartidosCounters(estado()).pagos).toBe(4);
        const despues = [
            [CompartidoAction.CONFIRMAR_PAGO, 500],
            [CompartidoAction.RECHAZAR_REVERSION, 700],
            [CompartidoAction.RECHAZAR_EDICION, 9],
        ].reduce((s, [kind, id]) => applyCompartidoAction(s, kind, id), estado());
        expect(compartidosCounters(despues).pagos).toBe(1);
    });
});

describe('bajas por responder', () => {
    it('cuentan como pendientes hasta que se responden', () => {
        const antes = { ...estado(), bajas: [{ id: '5' }, { id: '6' }] };
        expect(compartidosCounters(antes).pagos).toBe(6);

        const despues = applyCompartidoAction(antes, CompartidoAction.RESPONDER_BAJA, '5');
        expect(despues.bajas).toEqual([{ id: '6' }]);
        expect(compartidosCounters(despues).pagos).toBe(5);
    });
});

describe('needsRevalidation', () => {
    const conPagos = () => ({
        ...estado(),
        pagos: {
            porConfirmar: [
                { movement_id: 500, purchase_id: 1, sibling_purchase_id: 2 },
                { movement_id: 501, purchase_id: 1, sibling_purchase_id: 2 },
                { movement_id: 502, purchase_id: 5, sibling_purchase_id: 6 },
            ],
            esperando: [{ movement_id: 600, purchase_id: 2, sibling_purchase_id: 1 }],
        },
        reversiones: {
            porConfirmar: [
                { movement_id: 700, purchase_id: 6 },
                { movement_id: 701, purchase_id: 9 },
            ],
            esperando: [],
        },
    });

    it('aprobar un gasto o una edición siempre revalida', () => {
        expect(needsRevalidation(estado(), CompartidoAction.APROBAR, 30)).toBe(true);
        expect(needsRevalidation(estado(), CompartidoAction.APROBAR_EDICION, 9)).toBe(true);
    });

    it('las acciones sin efectos fuera de su tarjeta no revalidan', () => {
        [
            [CompartidoAction.RECHAZAR, 31],
            [CompartidoAction.REINTENTAR, 20],
            [CompartidoAction.DESCARTAR, 20],
            [CompartidoAction.RETIRAR_PAGO, 600],
            [CompartidoAction.RECHAZAR_REVERSION, 700],
            [CompartidoAction.CANCELAR_REVERSION, 800],
            [CompartidoAction.RECHAZAR_EDICION, 9],
            [CompartidoAction.CANCELAR_EDICION, 10],
        ].forEach(([kind, id]) => expect(needsRevalidation(conPagos(), kind, id)).toBe(false));
    });

    it('responder un pago revalida solo si queda otro pago del mismo gasto', () => {
        expect(needsRevalidation(conPagos(), CompartidoAction.CONFIRMAR_PAGO, 500)).toBe(true);
        expect(needsRevalidation(conPagos(), CompartidoAction.RECHAZAR_PAGO, 502)).toBe(false);
    });

    it('aceptar una reversión revalida solo si hay pagos pendientes de ese gasto', () => {
        expect(needsRevalidation(conPagos(), CompartidoAction.ACEPTAR_REVERSION, 700)).toBe(true);
        expect(needsRevalidation(conPagos(), CompartidoAction.ACEPTAR_REVERSION, 701)).toBe(false);
    });

    it('si no encuentra el elemento respondido, revalida', () => {
        expect(needsRevalidation(conPagos(), CompartidoAction.CONFIRMAR_PAGO, 999)).toBe(true);
    });
});
