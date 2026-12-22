import { create } from 'zustand';
import {
    fetchFinancialEntities,
    createEntity as apiCreateEntity,
    desvincularUsuarioEntidad,
} from '@/services/api';
import { withoutInvitationUrl } from '@/utils/entity-invitation';

export const UNLINKED_USER = {
    linked_user_id: null,
    linked_user_name: null,
    linked_user_email: null,
};

export const useEntitiesStore = create((set, get) => ({
    entities: [],
    loading: false,

    loadEntities: async (sessionId) => {
        set({ loading: true });
        try {
            const data = await fetchFinancialEntities(sessionId);
            set({ entities: data.filter((e) => !e.deleted) });
        } catch (err) {
            console.error('Error loading entities', err);
        } finally {
            set({ loading: false });
        }
    },

    createEntity: async (name, sessionId, email, { invitar = false } = {}) => {
        const payload = email ? { name, email, ...(invitar ? { invitar: true } : {}) } : { name };
        const created = await apiCreateEntity(payload, sessionId);
        set((state) => ({ entities: [...state.entities, withoutInvitationUrl(created)] }));
        return created;
    },

    getEntityById: (id) => {
        return get().entities.find((e) => e.id == id) || null;
    },

    addEntity: (entity) => {
        set((state) => ({
            entities: [...state.entities, entity],
        }));
    },

    updateEntity: (id, patch) => {
        set((state) => ({
            entities: state.entities.map((e) => (e.id == id ? { ...e, ...patch } : e)),
        }));
    },

    unlinkUser: async (id, sessionId) => {
        await desvincularUsuarioEntidad(id, sessionId);
        get().updateEntity(id, UNLINKED_USER);
    },

    removeEntity: (id) => {
        set((state) => ({
            entities: state.entities.filter((e) => e.id != id),
        }));
    },
}));
