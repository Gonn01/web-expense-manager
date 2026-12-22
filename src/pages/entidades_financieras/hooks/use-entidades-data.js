import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    fetchFinancialEntities,
    createEntity,
    deleteFinancialEntity,
    favoritoEntidad,
    restoreEntity,
} from '@/services/api';
import useAuth from '@/store/use-auth-store';
import { useEntitiesStore } from '@/store/use-entities-store';
import { useSettlementStore } from '@/store/use-settlement-store';
import { beginScreenRequest, hasScreenCache, useCachedState } from '@/store/use-screen-cache-store';
import { Currency } from '@/utils/enums';
import { withoutInvitationUrl } from '@/utils/entity-invitation';
import { usePusherChannel } from '@/hooks/use-pusher-channel';
import { userRealtimeChannel } from '@/utils/realtime-channel';

const CACHE_KEY = 'entidades';
const NO_ENTITIES = [];

export function useEntidadesData() {
    const { sessionId, user } = useAuth();
    const [allEntities, setAllEntities, cached] = useCachedState(CACHE_KEY, NO_ENTITIES);
    const [loading, setLoading] = useState(!cached);
    const { addEntity, removeEntity } = useEntitiesStore();

    const entities = useMemo(() => allEntities.filter((e) => !e.deleted), [allEntities]);
    const deletedEntities = useMemo(() => allEntities.filter((e) => e.deleted), [allEntities]);

    const loadEntities = useCallback(async () => {
        const isLatest = beginScreenRequest(CACHE_KEY);
        try {
            if (!hasScreenCache(CACHE_KEY)) setLoading(true);

            const data = await fetchFinancialEntities(sessionId);
            if (!isLatest()) return;

            const normalized = data.map((e) => ({
                ...e,
                balances: e.balances ?? [{ currency: Currency.ARS, amount: 0 }],
                activeExpenses: e.activeExpenses ?? 0,
                type: e.type ?? 'bank',
            }));

            setAllEntities(normalized);
        } catch (err) {
            console.error('Error fetching entities:', err);
        } finally {
            if (isLatest()) setLoading(false);
        }
    }, [sessionId, setAllEntities]);

    useEffect(() => {
        if (!sessionId) return;
        loadEntities();
    }, [sessionId, loadEntities]);

    const pusherEvents = useMemo(() => ({ 'invitacion.aceptada': loadEntities }), [loadEntities]);

    usePusherChannel(userRealtimeChannel(user?.id), pusherEvents);
    async function crearEntidad(payload) {
        const created = await createEntity(payload, sessionId);
        const entity = withoutInvitationUrl(created);
        setAllEntities((prev) => [entity, ...prev]);
        addEntity(entity);
        return created;
    }

    const actualizarInvitacion = useCallback(
        (id, pendingInvitation) =>
            setAllEntities((prev) =>
                prev.map((e) =>
                    e.id === id ? { ...e, pending_invitation: pendingInvitation } : e,
                ),
            ),
        [setAllEntities],
    );

    async function eliminarEntidad(id) {
        const deleted = await deleteFinancialEntity(id, sessionId);
        useSettlementStore.getState().applyUnmarked(deleted?.deleted_purchase_ids);
        setAllEntities((prev) =>
            prev.map((e) =>
                e.id === id
                    ? {
                          ...e,
                          deleted: true,
                          linked_user_id: null,
                          linked_user_name: null,
                          linked_user_email: null,
                          pending_invitation: null,
                      }
                    : e,
            ),
        );
        removeEntity(id);
    }

    async function toggleFavorito(entity) {
        const favorite = !entity.is_favorite;
        await favoritoEntidad(entity.id, favorite, sessionId);
        setAllEntities((prev) =>
            prev.map((e) => (e.id === entity.id ? { ...e, is_favorite: favorite } : e)),
        );
        useEntitiesStore.getState().updateEntity(entity.id, { is_favorite: favorite });
    }

    async function restaurarEntidad(id) {
        await restoreEntity(id, sessionId);
        const restored = allEntities.find((e) => e.id === id);
        setAllEntities((prev) => prev.map((e) => (e.id === id ? { ...e, deleted: false } : e)));
        if (restored) addEntity({ ...restored, deleted: false });
    }

    return {
        entities,
        deletedEntities,
        loading,
        crearEntidad,
        actualizarInvitacion,
        eliminarEntidad,
        restaurarEntidad,
        toggleFavorito,
    };
}
