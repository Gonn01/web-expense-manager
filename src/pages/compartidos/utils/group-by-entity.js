import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';

function entityLinkedTo(entities, userId) {
    if (userId == null) return null;
    return entities.find((e) => String(e.linked_user_id) === String(userId)) ?? null;
}

function entityById(entities, id) {
    if (id == null) return null;
    return entities.find((e) => String(e.id) === String(id)) ?? null;
}

function groupFor(entity, personName, fallbackEntity) {
    const named = entity ?? (fallbackEntity?.id != null ? fallbackEntity : null);
    if (named) return { key: entityGroupKey(named.id), name: named.name, isPerson: false };
    return {
        key: `person-${personName ?? '-'}`,
        name: personName ?? t('common.noEntity'),
        isPerson: true,
    };
}

export function emitidoGroup(item, entities) {
    return groupFor(entityById(entities, item.financial_entity_id), item.receiver_name, {
        id: item.financial_entity_id,
        name: item.entity_name,
    });
}

export function recibidoGroup(item, entities) {
    const entity =
        entityById(entities, item.assigned_entity_id) ??
        entityById(entities, item.suggested_entity_id) ??
        entityLinkedTo(entities, item.sender_id);
    return groupFor(entity, item.sender_name);
}

export function pagoGroup(pago, entities, userId) {
    const iRegistered = String(pago.created_by_user_id) === String(userId);
    const otherUserId = iRegistered ? pago.counterparty_user_id : pago.created_by_user_id;
    const otherName = iRegistered ? pago.counterparty_name : pago.registrar_name;
    return groupFor(entityLinkedTo(entities, otherUserId), otherName);
}

export function reversionGroup(reversion, entities, userId) {
    const iAmOwner = String(reversion.owner_user_id) === String(userId);
    const otherUserId = iAmOwner ? reversion.counterparty_user_id : reversion.owner_user_id;
    const otherName = iAmOwner ? reversion.counterparty_name : reversion.owner_name;
    return groupFor(entityLinkedTo(entities, otherUserId), otherName);
}

export function edicionGroup(edicion, entities, userId) {
    const iRequested = String(edicion.requested_by_user_id) === String(userId);
    const otherUserId = iRequested ? edicion.counterparty_user_id : edicion.requested_by_user_id;
    const otherName = iRequested ? edicion.counterparty_name : edicion.requester_name;
    return groupFor(entityLinkedTo(entities, otherUserId), otherName);
}

export function bajaGroup(baja, entities) {
    return groupFor(entityById(entities, baja.entity_id), baja.actor_name, {
        id: baja.entity_id,
        name: baja.entity_name,
    });
}

export const entityGroupKey = (entityId) => `entity-${entityId}`;

export function onlyEntity(items, entityId) {
    if (entityId == null || entityId === '') return items;
    const key = entityGroupKey(entityId);
    return items.filter((item) => item.group.key === key);
}

export function groupByEntity(items) {
    const groups = new Map();
    for (const item of items) {
        const group = groups.get(item.group.key) ?? { ...item.group, items: [] };
        group.items.push(item);
        groups.set(item.group.key, group);
    }
    return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, getIntlLocale()));
}
