import { useState } from 'react';
import InvitationDialogFrame from './InvitationDialogFrame';
import { useInvitationStore } from '@/store/use-invitation-store';
import { t } from '@/i18n';
import { invalidEmailMessage, isValidEmail } from '@/utils/email';

export default function InvitationEmailDialog() {
    const emailPrompt = useInvitationStore((s) => s.emailPrompt);
    if (!emailPrompt) return null;
    return (
        <InvitationEmailForm
            key={emailPrompt.initialEmail}
            initialEmail={emailPrompt.initialEmail}
        />
    );
}

function InvitationEmailForm({ initialEmail }) {
    const answerEmail = useInvitationStore((s) => s.answerEmail);
    const [email, setEmail] = useState(initialEmail);
    const [error, setError] = useState(null);
    const trimmed = email.trim();
    const canSave = trimmed !== '' && trimmed.toLowerCase() !== initialEmail.trim().toLowerCase();

    const submit = (e) => {
        e.preventDefault();
        if (!canSave) return;
        if (!isValidEmail(trimmed)) {
            setError(invalidEmailMessage());
            return;
        }
        answerEmail(trimmed);
    };

    return (
        <InvitationDialogFrame
            icon="alternate_email"
            title={t('invitation.changeEmailTitle')}
            description={t('invitation.changeEmailDescription')}
            onClose={() => answerEmail(null)}
        >
            <form onSubmit={submit}>
                <label className="sr-only" htmlFor="invitation-email">
                    {t('invitation.emailLabel')}
                </label>
                <input
                    id="invitation-email"
                    type="email"
                    data-autofocus
                    value={email}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? 'invitation-email-error' : undefined}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                    }}
                    placeholder={t('common.eGJohnEmailCom')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent text-slate-900 dark:text-white text-sm"
                />
                {error && (
                    <p
                        id="invitation-email-error"
                        role="alert"
                        className="text-xs text-red-500 mt-2"
                    >
                        {error}
                    </p>
                )}
                <p className="text-xs text-slate-500 dark:text-[#9eb7a8] mt-3">
                    {t('invitation.privacyNotice')}
                </p>
                <div className="flex justify-end gap-2 mt-6">
                    <button
                        type="button"
                        onClick={() => answerEmail(null)}
                        className="cursor-pointer h-10 px-4 rounded-lg text-sm font-bold text-slate-500 dark:text-[#9eb7a8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={!canSave}
                        className="cursor-pointer h-10 px-4 rounded-lg text-sm font-bold bg-primary hover:bg-primary/80 text-background-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {t('invitation.invite')}
                    </button>
                </div>
            </form>
        </InvitationDialogFrame>
    );
}
