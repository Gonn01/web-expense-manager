import { create } from 'zustand';
import { InviteChoice, isUnknownEmailError } from '@/utils/entity-invitation';
import { invalidEmailError, isValidEmail } from '@/utils/email';

export const useInvitationStore = create((set, get) => ({
    prompt: null,
    emailPrompt: null,
    share: null,

    ask: ({ email, allowCreate = true }) =>
        new Promise((resolve) => {
            get().prompt?.resolve(InviteChoice.CANCEL);
            set({ prompt: { email, allowCreate, resolve } });
        }),

    answer: (choice) => {
        const prompt = get().prompt;
        if (!prompt) return;
        set({ prompt: null });
        prompt.resolve(choice);
    },

    askEmail: ({ initialEmail = '' } = {}) =>
        new Promise((resolve) => {
            get().emailPrompt?.resolve(null);
            set({ emailPrompt: { initialEmail, resolve } });
        }),

    answerEmail: (email) => {
        const emailPrompt = get().emailPrompt;
        if (!emailPrompt) return;
        set({ emailPrompt: null });
        emailPrompt.resolve(email ? email.trim() : null);
    },

    openShare: ({ email, url }) => set({ share: { email, url } }),

    closeShare: () => set({ share: null }),
}));

export async function createEntityOrInvite({ name, email, create }) {
    if (email && !isValidEmail(email)) throw invalidEmailError();
    try {
        return await create(email ? { name, email } : { name });
    } catch (err) {
        if (!email || !isUnknownEmailError(err)) throw err;
        const store = useInvitationStore.getState();
        const choice = await store.ask({ email });
        if (choice === InviteChoice.CREATE) return create({ name });
        if (choice !== InviteChoice.INVITE) return null;
        const created = await create({ name, email, invitar: true });
        store.openShare({ email, url: created.invitation_url });
        return created;
    }
}
