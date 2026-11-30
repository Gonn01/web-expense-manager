import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { t } from '@/i18n';

export default function EliminarCuentaDialog({
    open,
    loading,
    hasPassword,
    googleAvailable,
    onSubmit,
    onCancel,
}) {
    const [password, setPassword] = useState('');

    useEffect(() => {
        if (!open) setPassword('');
    }, [open]);

    if (!open) return null;

    const needsGoogle = !hasPassword;
    const canSubmit = needsGoogle ? googleAvailable : Boolean(password);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!canSubmit || loading) return;
        onSubmit(needsGoogle ? undefined : password);
    };

    const hint = needsGoogle
        ? t(
              googleAvailable
                  ? 'configuracion.deleteAccountGoogleHint'
                  : 'configuracion.deleteAccountGoogleUnavailable',
          )
        : t('configuracion.deleteAccountPasswordHint');

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <form
                onSubmit={handleSubmit}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-account-title"
                aria-describedby="delete-account-message"
                className="w-full max-w-sm rounded-xl bg-white dark:bg-[#111714] p-6 border border-slate-200 dark:border-[#29382f] shadow-lg text-slate-900 dark:text-white"
            >
                <h2 id="delete-account-title" className="text-lg font-bold">
                    {t('configuracion.deleteAccountDialogTitle')}
                </h2>
                <p
                    id="delete-account-message"
                    className="text-sm text-slate-500 dark:text-[#9eb7a8] mt-1"
                >
                    {t('configuracion.deleteAccountDialogMessage')}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 mt-3">{hint}</p>

                {!needsGoogle && (
                    <>
                        <label
                            htmlFor="delete-account-password"
                            className="block text-sm mt-3 mb-1 text-slate-600 dark:text-slate-300"
                        >
                            {t('configuracion.passwordCurrent')}
                        </label>
                        <input
                            id="delete-account-password"
                            type="password"
                            autoFocus
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="w-full rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-background-dark px-3 py-2 text-sm text-slate-900 dark:text-white"
                        />
                    </>
                )}

                <div className="flex flex-wrap justify-end gap-2 mt-5">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="cursor-pointer h-10 px-4 rounded-lg text-sm font-bold text-slate-500 dark:text-[#9eb7a8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={loading || !canSubmit}
                        aria-busy={loading}
                        className="cursor-pointer inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-bold bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading && (
                            <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                        )}
                        {t(
                            needsGoogle
                                ? 'configuracion.deleteAccountGoogleConfirm'
                                : 'configuracion.deleteAccountConfirm',
                        )}
                    </button>
                </div>
            </form>
        </div>,
        document.body,
    );
}
