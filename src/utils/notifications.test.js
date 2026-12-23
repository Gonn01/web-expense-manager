import { describe, expect, it } from 'vitest';
import {
    buildNotification,
    deleteOfferState,
    linkedEntityToUnlink,
    mergeFirstPage,
    notificationTarget,
    takeAnnounceable,
} from './notifications';

const EVENTS = [
    'compartido.nuevo',
    'compartido.aprobado',
    'compartido.rechazado',
    'compartido.descartado',
    'compartido.desvinculado',
    'compartido.retirado',
    'compartido.editado',
    'pago.pendiente',
    'pago.confirmado',
    'pago.rechazado',
    'pago.retirado',
    'pago.reversion_solicitada',
    'pago.reversion_cancelada',
    'pago.reversion_aceptada',
    'pago.reversion_rechazada',
    'edicion.solicitada',
    'edicion.cancelada',
    'edicion.aprobada',
    'edicion.rechazada',
    'entidad.vinculada',
    'invitacion.aceptada',
    'entidad.desvinculada',
    'entidad.eliminada',
    'gasto.postergado',
    'gasto.postergacion_quitada',
];

describe('buildNotification', () => {
    it.each(EVENTS)('arma texto e ícono para %s', (event) => {
        const result = buildNotification(event, {
            actorName: 'Ana',
            receiverName: 'Luz',
            gastoName: 'Alquiler',
        });
        expect(result.message).toBeTruthy();
        expect(result.message).not.toContain('{{');
        expect(result.icon).toBeTruthy();
    });

    it('distingue los pedidos de pausa y reanudación de una edición', () => {
        expect(
            buildNotification('edicion.solicitada', {
                actorName: 'Ana',
                gastoName: 'Luz',
                paused: true,
            }).message,
        ).toBe('Ana pidió pausar "Luz". Respondé en Compartidos');
        expect(
            buildNotification('edicion.aprobada', {
                actorName: 'Ana',
                gastoName: 'Luz',
                paused: false,
            }).message,
        ).toBe('Ana aceptó reanudar "Luz"');
    });

    it('usa un texto genérico si no sabe quién actuó', () => {
        expect(buildNotification('entidad.desvinculada', {}).message).toContain('La otra persona');
    });

    it('devuelve null para un evento desconocido', () => {
        expect(buildNotification('otro.evento', {})).toBeNull();
    });
});

describe('notificationTarget', () => {
    it.each([
        'compartido.nuevo',
        'compartido.rechazado',
        'compartido.editado',
        'pago.pendiente',
        'pago.reversion_solicitada',
        'edicion.solicitada',
    ])('lleva a Compartidos si %s requiere una acción', (event) => {
        expect(notificationTarget({ event, data: { ownGastoId: 8 } }, [])).toBe('/app/compartidos');
    });

    it('lleva al gasto propio en los avisos informativos', () => {
        expect(notificationTarget({ event: 'pago.confirmado', data: { ownGastoId: 8 } }, [])).toBe(
            '/app/gastos/8',
        );
    });

    it('no lleva al detalle de un gasto que quedó pausado', () => {
        const ownGastoId = 9;
        expect(
            notificationTarget(
                { event: 'edicion.aprobada', data: { ownGastoId, paused: true } },
                [],
            ),
        ).toBeNull();
        expect(
            notificationTarget(
                { event: 'edicion.rechazada', data: { ownGastoId, paused: false } },
                [],
            ),
        ).toBeNull();
        expect(
            notificationTarget(
                { event: 'edicion.aprobada', data: { ownGastoId, paused: false } },
                [],
            ),
        ).toBe('/app/gastos/9');
    });

    it('lleva a la entidad solo si sigue existiendo', () => {
        const notification = { event: 'entidad.vinculada', data: { entityId: '7' } };
        expect(notificationTarget(notification, [{ id: 7 }])).toBe('/app/entidades/7');
        expect(notificationTarget(notification, [])).toBeNull();
    });

    it('lleva a la entidad cuando aceptan la invitación', () => {
        const notification = { event: 'invitacion.aceptada', data: { entityId: '7' } };
        expect(buildNotification(notification.event, { actorName: 'Ana' }).message).toBe(
            'Ana aceptó tu invitación',
        );
        expect(notificationTarget(notification, [{ id: 7 }])).toBe('/app/entidades/7');
    });

    it('avisa el premio por invitaciones y lleva a Configuración', () => {
        const notification = { event: 'plan.premio_ganado', data: { months: 1 } };
        expect(buildNotification(notification.event, notification.data)).toMatchObject({
            message: '¡Ganaste un mes de plan pago gratis por invitar a 3 personas!',
            tone: 'success',
        });
        expect(notificationTarget(notification, [])).toBe('/app/configuracion');
    });

    it('con varios meses juntos los nombra en plural', () => {
        expect(buildNotification('plan.premio_ganado', { months: 2 }).message).toBe(
            '¡Ganaste 2 meses de plan pago gratis por tus invitaciones!',
        );
        expect(buildNotification('plan.premio_ganado', {}).message).toBe(
            '¡Ganaste un mes de plan pago gratis por invitar a 3 personas!',
        );
    });

    it('no navega si una notificación vieja no tiene el gasto propio', () => {
        expect(notificationTarget({ event: 'pago.confirmado', data: {} }, [])).toBeNull();
    });
});

describe('linkedEntityToUnlink', () => {
    const notification = { event: 'entidad.desvinculada', data: { entityId: '7', actorId: 2 } };

    it('encuentra la entidad propia que sigue vinculada a quien avisó', () => {
        const entity = { id: 7, linked_user_id: '2' };
        expect(linkedEntityToUnlink(notification, [entity])).toBe(entity);
    });

    it('no ofrece nada si ya se desvinculó o apunta a otra persona', () => {
        expect(linkedEntityToUnlink(notification, [{ id: 7, linked_user_id: null }])).toBeNull();
        expect(linkedEntityToUnlink(notification, [{ id: 7, linked_user_id: 3 }])).toBeNull();
    });

    it('solo aplica a la desvinculación', () => {
        expect(
            linkedEntityToUnlink({ ...notification, event: 'entidad.vinculada' }, [
                { id: 7, linked_user_id: 2 },
            ]),
        ).toBeNull();
    });
});

describe('mergeFirstPage', () => {
    const item = (id, extra = {}) => ({ id: String(id), ...extra });

    it('conserva las páginas ya cargadas al llegar una notificación', () => {
        const current = [item(5), item(4), item(3), item(2)];
        const result = mergeFirstPage(current, '2', {
            items: [item(6), item(5), item(4)],
            next_before: '4',
        });
        expect(result.items.map((i) => i.id)).toEqual(['6', '5', '4', '3', '2']);
        expect(result.nextBefore).toBe('2');
    });

    it('reemplaza la lista si quedó un hueco', () => {
        const result = mergeFirstPage([item(2), item(1)], null, {
            items: [item(9), item(8)],
            next_before: '8',
        });
        expect(result.items.map((i) => i.id)).toEqual(['9', '8']);
        expect(result.nextBefore).toBe('8');
    });

    it('usa la página completa si no hay más', () => {
        const result = mergeFirstPage([item(1)], null, {
            items: [item(2), item(1)],
            next_before: null,
        });
        expect(result.items).toHaveLength(2);
        expect(result.nextBefore).toBeNull();
    });
});

describe('takeAnnounceable', () => {
    it('devuelve las notificaciones esperadas de la más vieja a la más nueva', () => {
        const pending = new Set(['3', '5']);
        const items = [{ id: 5 }, { id: 4 }, { id: 3 }];

        expect(takeAnnounceable(pending, items).map((item) => item.id)).toEqual([3, 5]);
    });

    it('no anuncia dos veces la misma notificación', () => {
        const pending = new Set(['3']);
        const items = [{ id: 3 }];

        takeAnnounceable(pending, items);

        expect(takeAnnounceable(pending, items)).toEqual([]);
    });

    it('conserva la que todavía no llegó', () => {
        const pending = new Set(['3', '9']);

        takeAnnounceable(pending, [{ id: 3 }]);

        expect([...pending]).toEqual(['9']);
    });
});

describe('varios pagos en un solo aviso', () => {
    it.each([
        ['pago.pendiente', 'Ana registró 3 pagos. Confirmalos en Compartidos'],
        ['pago.confirmado', 'Ana confirmó 3 de tus pagos'],
    ])('%s dice cuántos son', (event, message) => {
        expect(buildNotification(event, { actorName: 'Ana', paymentsCount: 3 }).message).toBe(
            message,
        );
    });
});

describe('oferta de eliminar el gasto propio', () => {
    const oferta = {
        event: 'compartido.desvinculado',
        data: { actorName: 'Juan', gastoName: 'Cena', offerDelete: true, ownGastoId: 8 },
    };

    it('pregunta si quiere eliminarlo también', () => {
        const { message, icon } = buildNotification(oferta.event, oferta.data);
        expect(message).toBe(
            'Juan eliminó el gasto compartido "Cena". ¿Querés eliminarlo vos también?',
        );
        expect(icon).toBe('delete');
    });

    it('queda pendiente hasta que se responde', () => {
        expect(deleteOfferState(oferta)).toBe('PENDING');
        expect(
            deleteOfferState({ ...oferta, data: { ...oferta.data, deleteAnswer: 'KEPT' } }),
        ).toBe('KEPT');
    });

    it('no ofrece nada sin la oferta o sin el gasto propio', () => {
        expect(
            deleteOfferState({ ...oferta, data: { ...oferta.data, offerDelete: undefined } }),
        ).toBeNull();
        expect(
            deleteOfferState({ ...oferta, data: { ...oferta.data, ownGastoId: null } }),
        ).toBeNull();
        expect(deleteOfferState({ ...oferta, event: 'pago.confirmado' })).toBeNull();
    });

    it('sin responder lleva a Compartidos y después al gasto que conservó', () => {
        expect(notificationTarget(oferta, [])).toBe('/app/compartidos');
        expect(
            notificationTarget({ ...oferta, data: { ...oferta.data, deleteAnswer: 'KEPT' } }, []),
        ).toBe('/app/gastos/8');
    });

    it('no navega a un gasto que ya se eliminó', () => {
        expect(
            notificationTarget(
                { ...oferta, data: { ...oferta.data, deleteAnswer: 'DELETED' } },
                [],
            ),
        ).toBeNull();
    });
});

describe('oferta al eliminar una entidad', () => {
    const base = {
        event: 'entidad.eliminada',
        data: { actorName: 'Juan', offerDelete: true, entityId: 7, entityName: 'Juan' },
    };

    it('pregunta por la entidad y sus gastos en una sola notificación', () => {
        expect(buildNotification(base.event, base.data).message).toBe(
            'Juan eliminó una entidad compartida con vos. ¿Querés eliminar también tu entidad "Juan" y sus gastos?',
        );
        expect(deleteOfferState(base)).toBe('PENDING');
    });

    it('sin entidad propia solo informa', () => {
        const data = { actorName: 'Juan' };
        expect(buildNotification(base.event, data).message).toBe(
            'Juan eliminó una entidad que tenía vinculada con vos.',
        );
        expect(deleteOfferState({ ...base, data })).toBeNull();
    });

    it('también permite desvincular desde esta notificación', () => {
        const notification = { event: 'entidad.eliminada', data: { entityId: '7', actorId: 2 } };
        expect(linkedEntityToUnlink(notification, [{ id: 7, linked_user_id: 2 }])).toEqual({
            id: 7,
            linked_user_id: 2,
        });
    });
});
