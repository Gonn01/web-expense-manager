import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLoginData } from './use-login-data';
import { t } from '@/i18n';
import { ErrorCode } from '@/utils/error-codes';

const validar = ({ email, password }) => {
    if (!email.includes('@')) return t('auth.invalidEmail');
    if (!password || password.length < 6) return t('auth.thePasswordMustBeAtLeast6');
    return '';
};

export function useLoginUI() {
    const nav = useNavigate();
    const { sessionExpired, registration, login, resend } = useLoginData();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [unverified, setUnverified] = useState(null);
    const [resending, setResending] = useState(false);
    const [verificationMessage, setVerificationMessage] = useState('');

    const handleLogin = async ({ email, password }) => {
        const msg = validar({ email, password });
        if (msg) {
            setError(msg);
            return false;
        }

        try {
            setLoading(true);
            setError('');
            setUnverified(null);
            setVerificationMessage('');
            await login({ email, password });
            nav('/app/dashboard', { replace: true });
            return true;
        } catch (err) {
            if (err.code === ErrorCode.EMAIL_NOT_VERIFIED) {
                setUnverified({ email: email.trim(), password });
            } else {
                setError(err.message || t('auth.authenticationError'));
            }
            return false;
        } finally {
            setLoading(false);
        }
    };

    const handleResendVerification = async () => {
        if (!unverified) return;
        try {
            setResending(true);
            setError('');
            const result = await resend(unverified);
            setVerificationMessage(
                result?.already_verified
                    ? t('auth.alreadyVerified')
                    : t('auth.verificationResent', { email: unverified.email }),
            );
        } catch (err) {
            setError(err.message || t('auth.authenticationError'));
        } finally {
            setResending(false);
        }
    };

    const clearError = () => {
        setError('');
        setUnverified(null);
        setVerificationMessage('');
    };

    return {
        loading,
        error,
        clearError,
        sessionExpired,
        registration,
        unverified,
        resending,
        verificationMessage,
        handleLogin,
        handleResendVerification,
    };
}
