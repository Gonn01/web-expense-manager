import { useId, useState } from 'react';
import Icon from '@/components/Icon';
import { t } from '@/i18n';

export default function PasswordInput({ value, onChange, placeholder }) {
    const [show, setShow] = useState(false);
    const inputId = useId();
    const helperId = useId();

    return (
        <div className="space-y-2">
            <label
                htmlFor={inputId}
                className="text-sm font-medium text-slate-700 dark:text-gray-300"
            >
                {t('auth.passwordLabel')}
            </label>
            <div className="relative">
                <input
                    id={inputId}
                    type={show ? 'text' : 'password'}
                    required
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    aria-describedby={helperId}
                    className="form-input block h-12 w-full rounded-lg border border-slate-300 dark:border-gray-700 bg-white dark:bg-background-dark px-3 text-slate-900 dark:text-white"
                />
                <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                    <Icon name={show ? 'visibility_off' : 'visibility'} className="text-xl" />
                </button>
            </div>
            <p id={helperId} className="text-xs text-slate-500 dark:text-gray-400">
                {t('auth.passwordHelper')}
            </p>
        </div>
    );
}
