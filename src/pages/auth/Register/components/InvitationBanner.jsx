import Icon from '@/components/Icon';
import { InvitationLink } from '../utils/invitation-link';
import { t } from '@/i18n';

export default function InvitationBanner({ invitation }) {
    if (!invitation || invitation.status === InvitationLink.LOADING) return null;

    if (invitation.status === InvitationLink.INVALID) {
        return (
            <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300"
            >
                <Icon name="link_off" className="text-base shrink-0" />
                <p>{t('invitation.invalidLink')}</p>
            </div>
        );
    }

    return (
        <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-emerald-800 dark:text-primary"
        >
            <Icon name="mail" className="text-base shrink-0" />
            <div>
                <p className="font-semibold">
                    {t('invitation.invitedYou', { name: invitation.inviter_name })}
                </p>
                <p className="mt-0.5 text-xs opacity-90">{t('invitation.invitedYouHint')}</p>
            </div>
        </div>
    );
}
