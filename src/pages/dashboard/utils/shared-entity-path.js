export const SHARED_ENTITY_PARAM = 'entidad';

export const sharedEntityPath = (entityId) =>
    `/app/compartidos?${SHARED_ENTITY_PARAM}=${encodeURIComponent(entityId)}`;
