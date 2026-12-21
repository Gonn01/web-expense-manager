import { create } from 'zustand';
import { login, loginWithFirebase, logout as closeSession } from '../services/api';

const USER_KEY = 'user';
const SESSION_KEY = 'sessionId';
const LEGACY_TOKEN_KEY = 'token';

const getStoredAuthData = () => {
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);
    const sessionId = localStorage.getItem(SESSION_KEY);
    if (!storedUser || !sessionId) {
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(SESSION_KEY);
        return { user: null, sessionId: null };
    }
    return { user: JSON.parse(storedUser), sessionId };
};

const useAuth = create((set, get) => {
    const signInWith = (request) => async (credentials) => {
        set({ loading: true, error: null });
        try {
            const { user, session_id: sessionId } = await request(credentials);

            set({ user, sessionId, loading: false });

            localStorage.setItem(USER_KEY, JSON.stringify(user));
            localStorage.setItem(SESSION_KEY, sessionId);

            return user;
        } catch (error) {
            set({ error: error.message, loading: false });
            throw error;
        }
    };

    return {
        ...getStoredAuthData(),
        loading: false,
        error: null,

        login: signInWith(login),

        loginWithFirebase: signInWith(loginWithFirebase),

        signOut: async () => {
            await closeSession(get().sessionId);
            get().logout();
        },

        logout: () => {
            const ownsStoredSession = localStorage.getItem(SESSION_KEY) === get().sessionId;
            set({ user: null, sessionId: null, error: null });

            if (!ownsStoredSession) return;
            localStorage.removeItem(USER_KEY);
            localStorage.removeItem(SESSION_KEY);
        },

        replaceSession: (sessionId) => {
            localStorage.setItem(SESSION_KEY, sessionId);
            set({ sessionId });
        },

        updateUser: (partial) =>
            set((state) => {
                const newUser = { ...(state.user || {}), ...partial };
                localStorage.setItem(USER_KEY, JSON.stringify(newUser));
                return { user: newUser };
            }),
    };
});

export default useAuth;
