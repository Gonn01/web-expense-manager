import { create } from 'zustand';
import {
    fetchNotificaciones,
    marcarNotificacionLeida,
    marcarNotificacionesLeidas,
    responderEliminacionNotificacion,
} from '@/services/api';
import { mergeFirstPage } from '@/utils/notifications';

const INITIAL_STATE = {
    items: [],
    unreadCount: 0,
    nextBefore: null,
    loading: false,
    loadingMore: false,
};

let latestRequest = 0;

export const useNotificacionesStore = create((set, get) => ({
    ...INITIAL_STATE,

    reset: () => {
        latestRequest += 1;
        set(INITIAL_STATE);
    },

    load: async (sessionId) => {
        if (!sessionId) return;
        const request = ++latestRequest;
        set((state) => ({ loading: state.items.length === 0 }));
        try {
            const page = await fetchNotificaciones({}, sessionId);
            if (request !== latestRequest) return;
            const { items, nextBefore } = mergeFirstPage(get().items, get().nextBefore, page);
            set({ items, nextBefore, unreadCount: page.unread_count, loading: false });
        } catch (err) {
            console.error('Error cargando notificaciones', err);
            if (request === latestRequest) set({ loading: false });
        }
    },

    loadMore: async (sessionId) => {
        const { nextBefore, loadingMore } = get();
        if (!sessionId || !nextBefore || loadingMore) return;
        const request = latestRequest;
        set({ loadingMore: true });
        try {
            const page = await fetchNotificaciones({ before: nextBefore }, sessionId);
            if (request !== latestRequest) return;
            set((state) => ({
                items: [
                    ...state.items,
                    ...page.items.filter(
                        (item) => !state.items.some((current) => current.id === item.id),
                    ),
                ],
                nextBefore: page.next_before,
                unreadCount: page.unread_count,
            }));
        } catch (err) {
            console.error('Error cargando más notificaciones', err);
        } finally {
            set({ loadingMore: false });
        }
    },

    markRead: async (id, sessionId) => {
        const target = get().items.find((item) => item.id === id);
        if (!sessionId || !target || target.read_at) return;
        const { unread_count: unreadCount } = await marcarNotificacionLeida(id, sessionId);
        const readAt = new Date().toISOString();
        set((state) => ({
            unreadCount,
            items: state.items.map((item) =>
                item.id === id ? { ...item, read_at: readAt } : item,
            ),
        }));
    },

    answerDeleteOffer: async (id, eliminar, sessionId) => {
        if (!sessionId) return null;
        const { notification, unread_count: unreadCount } = await responderEliminacionNotificacion(
            id,
            eliminar,
            sessionId,
        );
        set((state) => ({
            unreadCount,
            items: state.items.map((item) =>
                item.id === id ? { ...item, ...notification } : item,
            ),
        }));
        return notification;
    },

    markAllRead: async (sessionId) => {
        if (!sessionId) return;
        await marcarNotificacionesLeidas(sessionId);
        const readAt = new Date().toISOString();
        set((state) => ({
            unreadCount: 0,
            items: state.items.map((item) => ({ ...item, read_at: item.read_at ?? readAt })),
        }));
    },
}));
