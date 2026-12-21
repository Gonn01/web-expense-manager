import { create } from 'zustand';
import { fetchCategories, createCategory as apiCreateCategory } from '@/services/api';

export const useCategoriesStore = create((set) => ({
    categories: [],
    loading: false,

    loadCategories: async (sessionId) => {
        set({ loading: true });
        try {
            const data = await fetchCategories(sessionId);
            set({ categories: data });
        } catch (err) {
            console.error('Error loading categories', err);
        } finally {
            set({ loading: false });
        }
    },

    createCategory: async (name, sessionId) => {
        const created = await apiCreateCategory({ name }, sessionId);
        set((state) => ({ categories: [...state.categories, created] }));
        return created;
    },

    addCategory: (category) => {
        set((state) => ({
            categories: [...state.categories, category],
        }));
    },

    updateCategory: (id, patch) => {
        set((state) => ({
            categories: state.categories.map((c) => (c.id == id ? { ...c, ...patch } : c)),
        }));
    },

    removeCategory: (id) => {
        set((state) => ({
            categories: state.categories.filter((c) => c.id != id),
        }));
    },
}));
