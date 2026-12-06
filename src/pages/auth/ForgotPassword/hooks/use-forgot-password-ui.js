import { useState } from 'react';
import { useForgotPasswordData } from './use-forgot-password-data';
import { t } from '@/i18n';

export function useForgotPasswordUI() {
    const { sendReset } = useForgotPasswordData();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sentTo, setSentTo] = useState('');

    const handleSubmit = async ({ email }) => {
        const trimmed = email.trim();
        if (!trimmed.includes('@')) {
            setError(t('auth.invalidEmail'));
            return false;
        }

        try {
            setLoading(true);
            setError('');
            await sendReset(trimmed);
            setSentTo(trimmed);
            return true;
        } catch (err) {
            setError(err.message || t('auth.authenticationError'));
            return false;
        } finally {
            setLoading(false);
        }
    };

    const clearError = () => setError('');

    return { loading, error, clearError, sentTo, handleSubmit };
}
