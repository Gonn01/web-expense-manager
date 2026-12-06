import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import useAuth from '@/store/use-auth-store';
import { resendVerification } from '@/services/api';
import { clearSessionExpired, isSessionExpiredMarked } from '@/utils/session-expired';

export function useLoginData() {
    const location = useLocation();
    const auth = useAuth();

    const [sessionExpired] = useState(isSessionExpiredMarked);
    const [registration] = useState(() => location.state ?? null);
    useEffect(() => {
        clearSessionExpired();
    }, []);

    const login = (credentials) => auth.login(credentials);

    const resend = (credentials) => resendVerification(credentials);

    return { sessionExpired, registration, login, resend };
}
