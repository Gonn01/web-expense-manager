import { requestPasswordReset } from '@/services/api';

export function useForgotPasswordData() {
    const sendReset = (email) => requestPasswordReset(email);

    return { sendReset };
}
