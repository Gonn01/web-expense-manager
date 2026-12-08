import { roundMoney } from '@/utils/round-money';

export const remainderOf = (bucket) => Number(bucket?.remanente ?? 0);

export const paidOutOf = (bucket) => roundMoney(Number(bucket?.egreso ?? 0) - remainderOf(bucket));

export const netOf = (bucket) => roundMoney(Number(bucket?.ingreso ?? 0) - paidOutOf(bucket));

export const partialsOfEntity = (snapshot, entityId) =>
    (Array.isArray(snapshot?.partials) ? snapshot.partials : []).filter(
        (p) => String(p.entity_id) === String(entityId),
    );
