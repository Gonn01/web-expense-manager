import { create } from 'zustand';

const storageKey = (userId) => `onboarding:seen:${userId}`;

export function hasSeenOnboarding(userId) {
    if (userId == null) return true;
    try {
        return localStorage.getItem(storageKey(userId)) === '1';
    } catch {
        return true;
    }
}

function markOnboardingSeen(userId) {
    if (userId == null) return;
    try {
        localStorage.setItem(storageKey(userId), '1');
    } catch {}
}

const tourStorageKey = (userId) => `dashboardTour:seen:${userId}`;

export function hasSeenDashboardTour(userId) {
    if (userId == null) return true;
    try {
        return localStorage.getItem(tourStorageKey(userId)) === '1';
    } catch {
        return true;
    }
}

export function markDashboardTourSeen(userId) {
    if (userId == null) return;
    try {
        localStorage.setItem(tourStorageKey(userId), '1');
    } catch {}
}

export const useOnboardingStore = create((set, get) => ({
    open: false,
    userId: null,
    tourRequested: false,

    requestTour: () => set({ tourRequested: true }),

    clearTourRequest: () => set({ tourRequested: false }),

    openOnboarding: (userId) => set({ open: true, userId }),

    closeOnboarding: () => {
        markOnboardingSeen(get().userId);
        set({ open: false, userId: null });
    },
}));
