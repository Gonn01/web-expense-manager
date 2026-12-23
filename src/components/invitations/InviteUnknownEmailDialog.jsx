import InvitationDialogFrame from './InvitationDialogFrame';
import { useInvitationStore } from '@/store/use-invitation-store';
import { InviteChoice } from '@/utils/entity-invitation';
import { t } from '@/i18n';

const SECONDARY =
    'cursor-pointer h-10 px-4 rounded-lg text-sm font-bold text-slate-500 dark:text-[#9eb7a8] hover:bg-black/5 dark:hover:bg-white/10 transition-colors';

export default function InviteUnknownEmailDialog() {
    const prompt = useInvitationStore((s) => s.prompt);
    const answer = useInvitationStore((s) => s.answer);

    if (!prompt) return null;

    return (
        <InvitationDialogFrame
            icon="person_add"
            title={t('invitation.unknownEmailTitle')}
            description={t('invitation.unknownEmailMessage', { email: prompt.email })}
            onClose={() => answer(InviteChoice.CANCEL)}
        >
            <p className="text-xs text-slate-500 dark:text-[#9eb7a8] mb-4">
                {t('invitation.privacyNotice')}
            </p>
            <div className="flex flex-wrap justify-end gap-2">
                <button
                    type="button"
                    onClick={() => answer(InviteChoice.CANCEL)}
                    className={SECONDARY}
                >
                    {t('common.cancel')}
                </button>
                {prompt.allowCreate && (
                    <button
                        type="button"
                        onClick={() => answer(InviteChoice.CREATE)}
                        className={SECONDARY}
                    >
                        {t('entity.createWithoutLinking')}
                    </button>
                )}
                <button
                    type="button"
                    data-autofocus
                    onClick={() => answer(InviteChoice.INVITE)}
                    className="cursor-pointer h-10 px-4 rounded-lg text-sm font-bold bg-primary hover:bg-primary/80 text-background-dark transition-colors"
                >
                    {t('invitation.invite')}
                </button>
            </div>
        </InvitationDialogFrame>
    );
}
