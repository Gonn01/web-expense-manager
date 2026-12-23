import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/Icon';
import useAuth from '@/store/use-auth-store';
import { useDiscardGuard } from '@/hooks/use-discard-guard';
import { t } from '@/i18n';
import { Trans } from 'react-i18next';
import BusyContent from '@/components/BusyContent';
import { invalidEmailMessage, isInvalidEmailError, isValidEmail } from '@/utils/email';

export default function LinkUserDialog({
    entity,
    dialog,
    onClose,
    onVincular,
    onDesvincular,
    loading = false,
}) {
    const currentUserEmail = useAuth((s) => s.user?.email);
    const [emailInput, setEmailInput] = useState('');
    const [error, setError] = useState('');

    const isSelfEmail =
        !!currentUserEmail &&
        emailInput.trim().toLowerCase() === currentUserEmail.trim().toLowerCase();

    const closeDialog = useCallback(() => {
        if (loading) return;
        setEmailInput('');
        setError('');
        onClose();
    }, [loading, onClose]);

    const dirty = dialog === 'link' && emailInput.trim() !== '';
    const requestClose = useDiscardGuard(dirty, closeDialog, { busy: loading });

    useEffect(() => {
        if (!dialog) return;
        const onKey = (e) => e.key === 'Escape' && requestClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [dialog, requestClose]);

    const handleVincular = async () => {
        if (!emailInput.trim() || isSelfEmail) return;
        if (!isValidEmail(emailInput)) {
            setError(invalidEmailMessage());
            return;
        }
        setError('');
        try {
            const result = await onVincular(emailInput.trim());
            if (!result?.keepOpen) closeDialog();
        } catch (err) {
            setError(
                isInvalidEmailError(err)
                    ? invalidEmailMessage()
                    : err?.response?.data?.error || t('detalleEntidad.errorLinkingUser'),
            );
        }
    };

    const handleDesvincular = async () => {
        setError('');
        try {
            await onDesvincular();
            closeDialog();
        } catch (err) {
            setError(err?.response?.data?.error || t('detalleEntidad.errorUnlinkingUser'));
        }
    };

    return (
        <>
            {dialog &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
                        onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
                    >
                        <div className="w-full max-w-sm rounded-xl bg-white dark:bg-zinc-900 border dark:border-zinc-700 shadow-xl p-6">
                            {dialog === 'link' ? (
                                <>
                                    <h3 className="text-lg font-bold mb-2 dark:text-white flex items-center gap-2">
                                        <Icon name="link" className="text-base" />
                                        {t('detalleEntidad.linkUser')}
                                    </h3>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
                                        {t('detalleEntidad.enterTheUserSEmailThisEntity')}
                                    </p>
                                    <input
                                        type="email"
                                        placeholder={t('common.eGJohnEmailCom')}
                                        value={emailInput}
                                        disabled={loading}
                                        autoFocus
                                        onChange={(e) => {
                                            setEmailInput(e.target.value);
                                            setError('');
                                        }}
                                        onKeyDown={(e) => e.key === 'Enter' && handleVincular()}
                                        className="w-full px-3 py-2 rounded-lg border dark:border-zinc-700 bg-transparent dark:text-white text-sm disabled:opacity-60"
                                    />
                                    {isSelfEmail && (
                                        <p className="text-xs text-red-500 mt-2">
                                            {t('detalleEntidad.youCanTLinkYourOwnAccount')}
                                        </p>
                                    )}
                                </>
                            ) : (
                                <>
                                    <h3 className="text-lg font-bold mb-2 dark:text-white flex items-center gap-2">
                                        <Icon name="link_off" className="text-base text-red-500" />
                                        {t('detalleEntidad.unlinkUser')}
                                    </h3>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
                                        <Trans
                                            i18nKey="entity.unlinkConfirm"
                                            values={{
                                                name:
                                                    entity.linked_user_name ||
                                                    entity.linked_user_email ||
                                                    t('people.thisUser'),
                                            }}
                                            components={{
                                                name: (
                                                    <span className="font-medium text-zinc-700 dark:text-zinc-200" />
                                                ),
                                            }}
                                        />
                                    </p>
                                </>
                            )}

                            {error && (
                                <p role="alert" className="text-xs text-red-500 mt-2">
                                    {error}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={requestClose}
                                    disabled={loading}
                                    className="px-4 py-2 rounded-lg bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-black dark:text-white text-sm disabled:opacity-50"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="button"
                                    onClick={dialog === 'link' ? handleVincular : handleDesvincular}
                                    disabled={
                                        loading ||
                                        (dialog === 'link' && (!emailInput.trim() || isSelfEmail))
                                    }
                                    className={`relative px-4 py-2 rounded-lg text-sm font-medium flex items-center ${
                                        dialog === 'link'
                                            ? 'btn-save bg-primary text-background-dark font-bold'
                                            : 'bg-red-600 hover:bg-red-700 text-white'
                                    }`}
                                >
                                    <BusyContent busy={loading}>
                                        {dialog === 'link'
                                            ? t('detalleEntidad.link')
                                            : t('detalleEntidad.unlink')}
                                    </BusyContent>
                                </button>
                            </div>
                        </div>
                    </div>,
                    document.body,
                )}
        </>
    );
}
