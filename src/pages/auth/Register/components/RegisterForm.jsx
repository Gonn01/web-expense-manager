import { useState } from 'react';
import TextInput from '@/components/TextInput';
import PasswordInput from '../../components/PasswordInput';
import ErrorMessage from '../../components/ErrorMessage';
import SubmitButton from '../../components/SubmitButton';
import TermsCheckbox from './TermsCheckbox.jsx';
import { t } from '@/i18n';

export default function RegisterForm({
    loading,
    error,
    termsAccepted,
    onTermsChange,
    onErrorClear,
    onSubmit,
    initialEmail = '',
}) {
    const [form, setForm] = useState({
        name: '',
        email: initialEmail,
        password: '',
    });

    const onChange = (key, value) => {
        setForm({ ...form, [key]: value });
        if (error) onErrorClear();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onSubmit(form);
    };

    return (
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <TextInput
                label={t('common.name')}
                value={form.name}
                onChange={(e) => onChange('name', e.target.value)}
                placeholder={t('auth.eGJohnSmith')}
            />

            <TextInput
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => onChange('email', e.target.value)}
                placeholder={t('common.eGJohnEmailCom')}
            />

            <PasswordInput
                value={form.password}
                onChange={(e) => onChange('password', e.target.value)}
                placeholder={t('auth.eGMypassword123')}
            />

            <TermsCheckbox checked={termsAccepted} onChange={onTermsChange} />

            {error && <ErrorMessage message={error} />}
            <SubmitButton loading={loading} disabled={!termsAccepted}>
                {t('auth.signUp')}
            </SubmitButton>
        </form>
    );
}
