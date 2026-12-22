import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '@/components/Icon';
import EntityLinkFailedNotice from '@/components/EntityLinkFailedNotice';
import { useDiscardGuard } from '@/hooks/use-discard-guard';
import { t } from '@/i18n';
import BusyContent from '@/components/BusyContent';

export default function NewEntityModal({ open, onClose, onSave }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [saving, setSaving] = useState(false);
    const [linkError, setLinkError] = useState(null);
    const [emailError, setEmailError] = useState(null);
    const emailRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prev;
        };
    }, [open]);

    const dirty = name.trim() !== '' || email.trim() !== '';
    const discardAndClose = useCallback(() => {
        setName('');
        setEmail('');
        setLinkError(null);
        setEmailError(null);
        onClose?.();
    }, [onClose]);
    const requestClose = useDiscardGuard(dirty, discardAndClose, { busy: saving });

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && requestClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, requestClose]);

    const canSave = useMemo(() => name.trim().length > 0, [name]);

    const save = async ({ withoutLinking = false } = {}) => {
        if (!canSave || saving) return;
        setSaving(true);
        setLinkError(null);
        setEmailError(null);
        try {
            const result = await onSave?.({
                name: name.trim(),
                email: withoutLinking ? undefined : email.trim() || undefined,
            });
            if (result?.emailError) {
                setEmailError(result.emailError);
                emailRef.current?.focus();
                return;
            }
            if (result?.linkError) {
                setLinkError(result.linkError);
                return;
            }
            if (result?.created === false) return;
            setName('');
            setEmail('');
        } finally {
            setSaving(false);
        }
    };

    const handleSave = () => save();

    const focusAnotherEmail = () => {
        setLinkError(null);
        emailRef.current?.focus();
        emailRef.current?.select();
    };

    if (!open) return null;

    return createPortal(
        <>
            <div
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                onMouseDown={requestClose}
            />

            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8"
                aria-modal="true"
                role="dialog"
                aria-labelledby="new-entity-title"
                onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
            >
                <div className="relative flex flex-col w-full max-w-lg max-h-full overflow-y-auto bg-white dark:bg-[#18211b] rounded-xl border border-slate-300 dark:border-[#3d5245] shadow-xl">
                    <div className="flex items-start justify-between gap-3 p-4 sm:p-6">
                        <div className="flex flex-col gap-1">
                            <h2
                                id="new-entity-title"
                                className="text-slate-900 dark:text-white text-xl font-bold tracking-tight"
                            >
                                {t('modals.createNewEntity2')}
                            </h2>
                            <p className="text-slate-500 dark:text-[#9eb7a8] text-sm">
                                {t('modals.addANewBankPersonOrService')}
                            </p>
                        </div>
                        <button
                            type="button"
                            className="text-slate-500 dark:text-[#9eb7a8] transition-colors duration-200 hover:text-slate-900 dark:hover:text-white"
                            onClick={requestClose}
                            aria-label={t('common.close')}
                        >
                            <Icon name="close" />
                        </button>
                    </div>

                    <div className="flex-1 px-6 pb-6">
                        <div className="flex flex-col gap-4">
                            <label className="flex flex-col w-full">
                                <p className="text-slate-900 dark:text-white text-sm font-medium pb-2">
                                    {t('modals.entityName')}
                                </p>
                                <input
                                    className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white border border-slate-300 dark:border-[#3d5245] bg-slate-50 dark:bg-[#1c2620] h-12 placeholder:text-slate-400 dark:placeholder:text-[#9eb7a8] px-4 py-3 text-base font-normal"
                                    placeholder={t('modals.eGGaliciaBankJohnSmithEtc')}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoFocus
                                />
                            </label>

                            <label className="flex flex-col w-full">
                                <p className="text-slate-900 dark:text-white text-sm font-medium pb-2">
                                    {t('modals.linkToAUserOptional')}
                                </p>
                                <input
                                    ref={emailRef}
                                    type="email"
                                    aria-invalid={linkError || emailError ? true : undefined}
                                    aria-describedby={
                                        emailError ? 'new-entity-email-error' : undefined
                                    }
                                    className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-slate-900 dark:text-white border border-slate-300 dark:border-[#3d5245] bg-slate-50 dark:bg-[#1c2620] h-12 placeholder:text-slate-400 dark:placeholder:text-[#9eb7a8] px-4 py-3 text-base font-normal"
                                    placeholder={t('common.eGJohnEmailCom')}
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setLinkError(null);
                                        setEmailError(null);
                                    }}
                                />
                                {emailError && (
                                    <p
                                        id="new-entity-email-error"
                                        role="alert"
                                        className="text-xs text-red-500 mt-2"
                                    >
                                        {emailError}
                                    </p>
                                )}
                            </label>

                            {linkError && (
                                <EntityLinkFailedNotice
                                    message={linkError}
                                    busy={saving}
                                    onUseAnotherEmail={focusAnotherEmail}
                                    onCreateWithoutLinking={() => save({ withoutLinking: true })}
                                />
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 p-6 bg-slate-50/60 dark:bg-[#1c2620]/60 border-t border-slate-300 dark:border-[#3d5245]">
                        <button
                            type="button"
                            disabled={saving}
                            className="flex w-full sm:w-auto min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-11 px-5 bg-slate-100 dark:bg-[#29382f] text-slate-900 dark:text-white text-sm font-bold tracking-wide transition-colors duration-200 hover:bg-slate-200 dark:hover:bg-[#34453a] disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={requestClose}
                        >
                            <span className="truncate">{t('common.cancel')}</span>
                        </button>
                        <button
                            type="button"
                            disabled={!canSave || saving || Boolean(linkError)}
                            className="btn-save relative flex w-full sm:w-auto min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-11 px-5 bg-primary text-[#111714] text-sm font-bold tracking-wide transition-opacity duration-200 hover:opacity-80"
                            onClick={handleSave}
                        >
                            <BusyContent busy={saving} className="truncate">
                                {t('modals.saveEntity')}
                            </BusyContent>
                        </button>
                    </div>
                </div>
            </div>
        </>,
        document.body,
    );
}
