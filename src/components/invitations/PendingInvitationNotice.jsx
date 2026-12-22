import Icon from '@/components/Icon';
import { formatDateShort } from '@/utils/format-date';
import { t } from '@/i18n';

const ACTION =
    'cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-wait';

export default function PendingInvitationNotice({
    invitation,
    onResend,
    onChangeEmail,
    onCancel,
    busy = false,
}) {
    if (!invitation) return null;

    return (
        <div
            role="status"
            className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-sm text-sky-800 dark:text-sky-300"
        >
            <Icon name="schedule_send" className="text-base" />
            <div className="min-w-0 flex-1">
                <p className="font-medium break-words">
                    {t('invitation.pendingFor', { email: invitation.email })}
                </p>
                {invitation.expires_at && (
                    <p className="text-xs opacity-80">
                        {t('invitation.expiresOn', {
                            date: formatDateShort(invitation.expires_at),
                        })}
                    </p>
                )}
            </div>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={onResend}
                    disabled={busy}
                    className={`${ACTION} bg-sky-600 hover:bg-sky-700 text-white`}
                >
                    {t('invitation.resend')}
                </button>
                <button
                    type="button"
                    onClick={onChangeEmail}
                    disabled={busy}
                    className={`${ACTION} text-sky-800 dark:text-sky-200 hover:bg-sky-500/15`}
                >
                    {t('invitation.changeEmail')}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={busy}
                    className={`${ACTION} text-red-600 dark:text-red-400 hover:bg-red-500/10`}
                >
                    {t('invitation.cancel')}
                </button>
            </div>
        </div>
    );
}
