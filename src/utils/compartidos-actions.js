import { ExpenseStatus } from './enums';
import { countGastosPorResolver } from './compartidos-pending';

export const CompartidoAction = Object.freeze({
    APROBAR: 'aprobar',
    RECHAZAR: 'rechazar',
    REINTENTAR: 'reintentar',
    DESCARTAR: 'descartar',
    RETIRAR: 'retirar',
    CONFIRMAR_PAGO: 'confirmarPago',
    RECHAZAR_PAGO: 'rechazarPago',
    RETIRAR_PAGO: 'retirarPago',
    ACEPTAR_REVERSION: 'aceptarReversion',
    RECHAZAR_REVERSION: 'rechazarReversion',
    CANCELAR_REVERSION: 'cancelarReversion',
    APROBAR_EDICION: 'aprobarEdicion',
    RECHAZAR_EDICION: 'rechazarEdicion',
    CANCELAR_EDICION: 'cancelarEdicion',
    RESPONDER_BAJA: 'responderBaja',
});

const withoutId = (list = [], id, key = 'id') => list.filter((it) => it[key] !== id);

const updateList = (state, group, side, list) => ({
    ...state,
    [group]: { ...state[group], [side]: list },
});

export function applyCompartidoAction(state, kind, id) {
    const { compartidos, pagos, reversiones, ediciones } = state;
    switch (kind) {
        case CompartidoAction.APROBAR:
            return updateList(
                state,
                'compartidos',
                'recibidos',
                withoutId(compartidos.recibidos, id),
            );
        case CompartidoAction.RECHAZAR:
            return updateList(
                state,
                'compartidos',
                'recibidos',
                compartidos.recibidos.map((r) =>
                    r.id === id ? { ...r, status: ExpenseStatus.REJECTED } : r,
                ),
            );
        case CompartidoAction.REINTENTAR:
            return updateList(
                state,
                'compartidos',
                'emitidos',
                compartidos.emitidos.map((e) =>
                    e.id === id ? { ...e, copy_status: ExpenseStatus.PENDING_APPROVAL } : e,
                ),
            );
        case CompartidoAction.DESCARTAR:
            return updateList(
                state,
                'compartidos',
                'emitidos',
                withoutId(compartidos.emitidos, id),
            );
        case CompartidoAction.RETIRAR:
            return updateList(
                updateList(state, 'compartidos', 'emitidos', withoutId(compartidos.emitidos, id)),
                'pagos',
                'esperando',
                pagos.esperando.filter((pago) => String(pago.purchase_id) !== String(id)),
            );
        case CompartidoAction.CONFIRMAR_PAGO:
        case CompartidoAction.RECHAZAR_PAGO:
            return updateList(
                state,
                'pagos',
                'porConfirmar',
                withoutId(pagos.porConfirmar, id, 'movement_id'),
            );
        case CompartidoAction.RETIRAR_PAGO:
            return updateList(
                state,
                'pagos',
                'esperando',
                withoutId(pagos.esperando, id, 'movement_id'),
            );
        case CompartidoAction.ACEPTAR_REVERSION:
        case CompartidoAction.RECHAZAR_REVERSION:
            return updateList(
                state,
                'reversiones',
                'porConfirmar',
                withoutId(reversiones.porConfirmar, id, 'movement_id'),
            );
        case CompartidoAction.CANCELAR_REVERSION:
            return updateList(
                state,
                'reversiones',
                'esperando',
                withoutId(reversiones.esperando, id, 'movement_id'),
            );
        case CompartidoAction.APROBAR_EDICION:
        case CompartidoAction.RECHAZAR_EDICION:
            return updateList(
                state,
                'ediciones',
                'porConfirmar',
                withoutId(ediciones.porConfirmar, id),
            );
        case CompartidoAction.CANCELAR_EDICION:
            return updateList(state, 'ediciones', 'esperando', withoutId(ediciones.esperando, id));
        case CompartidoAction.RESPONDER_BAJA:
            return { ...state, bajas: withoutId(state.bajas, id) };
        default:
            return state;
    }
}

const purchaseIdsOfPago = (pago) =>
    [pago.purchase_id, pago.sibling_purchase_id].filter((id) => id != null).map(String);

function otroPagoDelMismoGasto(state, purchaseIds, movementId) {
    const ids = new Set(purchaseIds.map(String));
    return [...(state.pagos?.porConfirmar ?? []), ...(state.pagos?.esperando ?? [])].some(
        (pago) =>
            pago.movement_id !== movementId && purchaseIdsOfPago(pago).some((id) => ids.has(id)),
    );
}

export function needsRevalidation(state, kind, id) {
    switch (kind) {
        case CompartidoAction.APROBAR:
        case CompartidoAction.APROBAR_EDICION:
            return true;
        case CompartidoAction.CONFIRMAR_PAGO:
        case CompartidoAction.RECHAZAR_PAGO: {
            const pago = state.pagos?.porConfirmar?.find((p) => p.movement_id === id);
            if (!pago) return true;
            return otroPagoDelMismoGasto(state, purchaseIdsOfPago(pago), id);
        }
        case CompartidoAction.ACEPTAR_REVERSION: {
            const reversion = state.reversiones?.porConfirmar?.find((r) => r.movement_id === id);
            if (!reversion) return true;
            return otroPagoDelMismoGasto(state, [reversion.purchase_id], id);
        }
        default:
            return false;
    }
}

export function compartidosCounters({ compartidos, pagos, reversiones, ediciones, bajas }) {
    return {
        gastos: countGastosPorResolver(compartidos),
        pagos:
            (pagos?.porConfirmar?.length ?? 0) +
            (reversiones?.porConfirmar?.length ?? 0) +
            (ediciones?.porConfirmar?.length ?? 0) +
            (bajas?.length ?? 0),
    };
}
