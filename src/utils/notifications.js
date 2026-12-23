import { t } from '@/i18n';

const quoted = (name) => (name ? `"${name}"` : t('realtime.anExpense'));
const isPausedFlag = (paused) => typeof paused === 'boolean';
const pauseIcon = (paused) => (paused ? 'pause_circle' : 'play_circle');

const BUILDERS = {
    'compartido.nuevo': ({ actorName, who, gastoName }) => ({
        message: actorName
            ? t('realtime.newSharedFrom', { who, expense: quoted(gastoName) })
            : t('common.youReceivedANewSharedExpense'),
        icon: 'call_received',
    }),
    'compartido.aprobado': ({ receiver, gastoName }) => ({
        message: t('realtime.expenseAccepted', {
            who: receiver,
            expense: gastoName ? ` "${gastoName}"` : '',
        }),
        icon: 'check_circle',
        tone: 'success',
    }),
    'compartido.rechazado': ({ receiver, gastoName }) => ({
        message: t('realtime.expenseRejected', {
            who: receiver,
            expense: gastoName ? ` "${gastoName}"` : '',
        }),
        icon: 'cancel',
        tone: 'error',
    }),
    'compartido.descartado': ({ who }) => ({
        message: t('realtime.expenseDiscarded', { who }),
        icon: 'delete',
    }),
    'compartido.desvinculado': ({ who, gastoName, confirmedPayments, offerDelete }) => ({
        message: `${
            offerDelete
                ? t('realtime.expenseDeletedOffer', { who, expense: quoted(gastoName) })
                : t('realtime.expenseUnshared', { who, expense: quoted(gastoName) })
        }${confirmedPayments > 0 ? t('realtime.expenseUnsharedConfirmed') : ''}`,
        icon: offerDelete ? 'delete' : 'link_off',
    }),
    'compartido.retirado': ({ who, gastoName }) => ({
        message: t('realtime.expenseWithdrawn', { who, expense: quoted(gastoName) }),
        icon: 'undo',
    }),
    'compartido.editado': ({ who, gastoName }) => ({
        message: t('realtime.unacceptedExpenseEdited', { who, expense: quoted(gastoName) }),
        icon: 'edit',
    }),
    'pago.pendiente': ({ actorName, who, paymentsCount = 1 }) => ({
        message: actorName
            ? t('realtime.paymentPending', { who, count: paymentsCount })
            : t('common.youHaveAPaymentToConfirmIn'),
        icon: 'pending_actions',
        tone: 'success',
    }),
    'pago.confirmado': ({ who, paymentsCount = 1 }) => ({
        message: t('realtime.paymentConfirmed', { who, count: paymentsCount }),
        icon: 'task_alt',
        tone: 'success',
    }),
    'pago.rechazado': ({ who }) => ({
        message: t('realtime.paymentRejected', { who }),
        icon: 'cancel',
        tone: 'error',
    }),
    'pago.retirado': ({ who }) => ({
        message: t('realtime.paymentWithdrawn', { who }),
        icon: 'undo',
    }),
    'pago.reversion_solicitada': ({ who }) => ({
        message: t('realtime.reversalRequested', { who }),
        icon: 'undo',
        tone: 'success',
    }),
    'pago.reversion_cancelada': ({ who }) => ({
        message: t('realtime.reversalCancelled', { who }),
        icon: 'undo',
    }),
    'pago.reversion_aceptada': ({ who }) => ({
        message: t('realtime.reversalAccepted', { who }),
        icon: 'task_alt',
        tone: 'success',
    }),
    'pago.reversion_rechazada': ({ who }) => ({
        message: t('realtime.reversalRejected', { who }),
        icon: 'cancel',
        tone: 'error',
    }),
    'edicion.solicitada': ({ who, gastoName, paused }) => ({
        message: isPausedFlag(paused)
            ? t(paused ? 'realtime.pauseRequested' : 'realtime.resumeRequested', {
                  who,
                  expense: quoted(gastoName),
              })
            : t('realtime.editRequested', { who, expense: ` ${quoted(gastoName)}` }),
        icon: isPausedFlag(paused) ? pauseIcon(paused) : 'edit',
        tone: 'success',
    }),
    'edicion.cancelada': ({ who, paused }) => ({
        message: isPausedFlag(paused)
            ? t(paused ? 'realtime.pauseCancelled' : 'realtime.resumeCancelled', { who })
            : t('realtime.editCancelled', { who }),
        icon: 'edit_off',
    }),
    'edicion.aprobada': ({ who, gastoName, paused }) => ({
        message: isPausedFlag(paused)
            ? t(paused ? 'realtime.pauseApproved' : 'realtime.resumeApproved', {
                  who,
                  expense: quoted(gastoName),
              })
            : t('realtime.editApproved', {
                  who,
                  expense: gastoName ? t('realtime.ofExpense', { expense: gastoName }) : '',
              }),
        icon: isPausedFlag(paused) ? pauseIcon(paused) : 'task_alt',
        tone: 'success',
    }),
    'edicion.rechazada': ({ who, gastoName, paused }) => ({
        message: isPausedFlag(paused)
            ? t(paused ? 'realtime.pauseRejected' : 'realtime.resumeRejected', {
                  who,
                  expense: quoted(gastoName),
              })
            : t('realtime.editRejected', {
                  who,
                  expense: gastoName ? t('realtime.ofExpense', { expense: gastoName }) : '',
              }),
        icon: 'cancel',
        tone: 'error',
    }),
    'entidad.vinculada': ({ who }) => ({
        message: t('realtime.entityLinked', { who }),
        icon: 'link',
    }),
    'invitacion.aceptada': ({ who }) => ({
        message: t('realtime.invitationAccepted', { who }),
        icon: 'person_add',
        tone: 'success',
    }),
    'plan.premio_ganado': ({ months }) => ({
        message: t('realtime.planRewardEarned', { count: Number(months) || 1 }),
        icon: 'redeem',
        tone: 'success',
    }),
    'entidad.desvinculada': ({ who }) => ({
        message: t('realtime.entityUnlinked', { who }),
        icon: 'link_off',
    }),
    'entidad.eliminada': ({ who, offerDelete, entityName, confirmedPayments }) => ({
        message: `${
            offerDelete
                ? t('realtime.entityDeletedOffer', { who, entity: entityName ?? '' })
                : t('realtime.entityDeleted', { who })
        }${confirmedPayments > 0 ? t('realtime.expenseUnsharedConfirmed') : ''}`,
        icon: 'delete',
    }),
    'gasto.postergado': ({ who, gastoName }) => ({
        message: t('realtime.expensePostponed', { who, expense: quoted(gastoName) }),
        icon: 'schedule',
    }),
    'gasto.postergacion_quitada': ({ who, gastoName }) => ({
        message: t('realtime.expenseUnpostponed', { who, expense: quoted(gastoName) }),
        icon: 'update',
    }),
};

export function buildNotification(event, data = {}) {
    const build = BUILDERS[event];
    if (!build) return null;
    return {
        tone: undefined,
        ...build({
            ...data,
            who: data.actorName || t('common.theOtherPerson'),
            receiver: data.receiverName || t('common.aUser'),
        }),
    };
}

export function takeAnnounceable(pendingIds, items) {
    const ready = items
        .filter((item) => pendingIds.has(String(item.id)))
        .sort((a, b) => Number(a.id) - Number(b.id));
    for (const item of ready) pendingIds.delete(String(item.id));
    return ready;
}

const ACTION_EVENTS = new Set([
    'compartido.nuevo',
    'compartido.editado',
    'compartido.rechazado',
    'pago.pendiente',
    'pago.reversion_solicitada',
    'edicion.solicitada',
]);

export const DeleteAnswer = Object.freeze({ DELETED: 'DELETED', KEPT: 'KEPT' });

function offersDelete({ event, data = {} }) {
    if (data.offerDelete !== true) return false;
    if (event === 'compartido.desvinculado') return data.ownGastoId != null;
    if (event === 'entidad.eliminada') return data.entityId != null;
    return false;
}

export function deleteOfferState(notification) {
    if (!offersDelete(notification)) return null;
    return notification.data.deleteAnswer ?? 'PENDING';
}

function leftExpensePaused(event, data) {
    if (typeof data.paused !== 'boolean') return false;
    return event === 'edicion.aprobada' ? data.paused : !data.paused;
}

const isEntityTargetEvent = (event) =>
    event.startsWith('entidad.') || event === 'invitacion.aceptada';

export function notificationTarget(notification, entities) {
    const { event, data = {} } = notification;
    if (ACTION_EVENTS.has(event) || deleteOfferState(notification) === 'PENDING') {
        return '/app/compartidos';
    }
    if (event === 'plan.premio_ganado') return '/app/configuracion';
    if (data.deleteAnswer === DeleteAnswer.DELETED) return null;
    if (leftExpensePaused(event, data)) return null;
    if (data.ownGastoId != null) return `/app/gastos/${data.ownGastoId}`;
    if (!isEntityTargetEvent(event) || data.entityId == null) return null;
    const exists = entities.some((entity) => String(entity.id) === String(data.entityId));
    return exists ? `/app/entidades/${data.entityId}` : null;
}

export function linkedEntityToUnlink(notification, entities) {
    if (!['entidad.desvinculada', 'entidad.eliminada'].includes(notification.event)) return null;
    const { entityId, actorId } = notification.data ?? {};
    if (entityId == null || actorId == null) return null;
    return (
        entities.find(
            (entity) =>
                String(entity.id) === String(entityId) &&
                String(entity.linked_user_id) === String(actorId),
        ) ?? null
    );
}

export function mergeFirstPage(currentItems, currentNextBefore, page) {
    const lastOfPage = page.items.at(-1);
    if (!currentItems.length || !lastOfPage || page.next_before == null) {
        return { items: page.items, nextBefore: page.next_before };
    }
    const oldestInPage = Number(lastOfPage.id);
    const overlaps = currentItems.some((item) => Number(item.id) >= oldestInPage);
    if (!overlaps) return { items: page.items, nextBefore: page.next_before };
    return {
        items: [...page.items, ...currentItems.filter((item) => Number(item.id) < oldestInPage)],
        nextBefore: currentNextBefore,
    };
}
