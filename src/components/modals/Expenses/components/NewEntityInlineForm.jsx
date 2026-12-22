import { useRef } from 'react';
import EntityLinkFailedNotice from '@/components/EntityLinkFailedNotice';
import { t } from '@/i18n';
import BusyContent from '@/components/BusyContent';

const inputClass =
    'h-11 w-full rounded-lg bg-white dark:bg-[#111714] border border-slate-300 dark:border-[#3d5245] text-slate-900 dark:text-white px-3 disabled:opacity-60';

export default function NewEntityInlineForm({
    name,
    setName,
    email,
    setEmail,
    loading,
    onCancel,
    onCreate,
    link,
}) {
    const emailRef = useRef(null);
    const linkError = link?.linkError ?? null;
    const emailError = link?.emailError ?? null;
    const onEnter = (e) => e.key === 'Enter' && !linkError && onCreate();

    const focusAnotherEmail = () => {
        link?.onUseAnotherEmail?.();
        emailRef.current?.focus();
        emailRef.current?.select();
    };

    return (
        <div className="mt-3 p-3 border border-slate-200 dark:border-[#29382f] rounded-lg bg-slate-50 dark:bg-[#1c2620] space-y-3">
            <input
                disabled={loading}
                className={inputClass}
                placeholder={t('modals.eGGaliciaBank')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={setEmail ? undefined : onEnter}
                autoFocus
            />

            {setEmail && (
                <input
                    ref={emailRef}
                    type="email"
                    aria-invalid={linkError || emailError ? true : undefined}
                    aria-describedby={emailError ? 'new-entity-inline-email-error' : undefined}
                    disabled={loading}
                    className={inputClass}
                    placeholder={t('modals.eGJohnEmailComOptional')}
                    value={email ?? ''}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={onEnter}
                />
            )}

            {emailError && (
                <p id="new-entity-inline-email-error" role="alert" className="text-xs text-red-500">
                    {emailError}
                </p>
            )}

            {linkError && (
                <EntityLinkFailedNotice
                    message={linkError}
                    busy={loading}
                    onUseAnotherEmail={focusAnotherEmail}
                    onCreateWithoutLinking={link.onCreateWithoutLinking}
                />
            )}

            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className={`text-sm px-3 py-1.5 rounded-lg
                    ${loading ? 'bg-slate-100/60 dark:bg-[#29382f]/60 cursor-not-allowed text-slate-400 dark:text-white/50' : 'bg-slate-100 dark:bg-[#29382f] text-slate-900 dark:text-white cursor-pointer'}`}
                >
                    {t('common.cancel')}
                </button>

                <button
                    type="button"
                    onClick={onCreate}
                    disabled={loading || !name.trim() || Boolean(linkError)}
                    className="btn-save relative text-sm px-3 py-1.5 rounded-lg flex items-center bg-primary text-black cursor-pointer"
                >
                    <BusyContent busy={loading}>{t('modals.create')}</BusyContent>
                </button>
            </div>
        </div>
    );
}
